package api

import (
	"encoding/json"
	"fmt"
	"io/ioutil"
	"math/rand"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/sulangrepo/core/backend/internal/api_helper"
	"github.com/sulangrepo/core/backend/internal/authtoken"
	"github.com/sulangrepo/core/backend/internal/config"
	"github.com/sulangrepo/core/backend/internal/logger"
	"github.com/sulangrepo/core/backend/internal/mongodb"
	"github.com/sulangrepo/core/backend/internal/slack"
	utils "github.com/sulangrepo/core/backend/internal/utils"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
)

var (
	googleOAuthConfig = &oauth2.Config{
		RedirectURL:  config.GetString("api.google_redirect_uri"),
		ClientID:     config.GetString("api.google_client_id"),
		ClientSecret: config.GetString("api.google_client_secret"),
		Scopes:       []string{"https://www.googleapis.com/auth/userinfo.email"},
		Endpoint:     google.Endpoint,
	}
	randomState string
)

type GoogleUserInfo struct {
	Email    string `json:"email"`
	Domain   string `json:"hd"`
	ID       string `json:"id"`
	Picture  string `json:"picture"`
	Name     string `json:"name"`
	Verified bool   `json:"verified_email"`
}

// HandleLoginWithPassword is the main API handler for manual authentication.
func HandleLoginWithPassword(gc *gin.Context) {
	var params struct {
		Email    string `form:"email" binding:"required"`
		Password string `form:"password" binding:"required"`
	}

	if gc.Bind(&params) != nil {
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()
	// use user email to find the user in Mongo
	u, err := sess.FindUserByEmail(params.Email)
	if err != nil {
		logger.Error("[API] Failed to login user (email: %s) via standard password authentication: %s", params.Email, err.Error())
		api_helper.SendErrorResponse(gc, 404, api_helper.ErrUserNotFound)
		return
	}
	if !u.CheckPassword(params.Password) {
		api_helper.SendErrorResponse(gc, 403, api_helper.ErrIncorrectPassword)
		return
	}

	payload := u.Email
	h := authtoken.NewHandler(config.GetString("sulang.auth_secret"))
	mt := h.Generate(payload)
	expiry := time.Now().Local().Add(time.Hour * 10)
	// set cookie with token
	cookie := &http.Cookie{
		Name:     AuthCookieName,
		Value:    mt,
		Path:     "/api",
		Expires:  expiry,
		HttpOnly: config.ProdModeEnabled,
		Secure:   config.GetBool("api.secure_cookies"),
		MaxAge:   MaxOperatorAuthCookieAge,
	}

	if cookie.Secure {
		cookie.SameSite = 4
	}

	http.SetCookie(gc.Writer, cookie)
	xsrf := GenerateXSRFGuard(mt)
	bulkr := map[string]interface{}{
		"user": u,
		"xsrf": xsrf,
	}
	gc.Writer.Header().Set("X-Xsrf-Guard", xsrf)
	api_helper.SendRequestedObject(gc, bulkr)
}

// HandleLoginWithFacebook is the main API handler for Facebook authentication.
func HandleLoginWithFacebook(gc *gin.Context) {
	var params struct {
		AccessToken string `form:"accessToken"`
		Email       string `form:"email"`
		Name        string `form:"name"`
		Picture     string `form:"picture"`
		FBUserID    string `form:"fbUserId"`
	}
	if gc.Bind(&params) != nil {
		return
	}

	// proceed to first lookup the user by email
	sess := mongodb.NewSession()
	defer sess.Close()

	h := authtoken.NewHandler(config.GetString("sulang.auth_secret"))
	mt := h.Generate(params.Email)
	expiry := time.Now().Local().Add(time.Hour * 10)
	// set cookie with token
	cookie := &http.Cookie{
		Name:     AuthCookieName,
		Value:    mt,
		Path:     "/api",
		Expires:  expiry,
		HttpOnly: config.ProdModeEnabled,
		Secure:   config.GetBool("api.secure_cookies"),
		MaxAge:   MaxOperatorAuthCookieAge,
	}

	if cookie.Secure {
		cookie.SameSite = 4
	}
	u, err := sess.FindUserByEmail(params.Email)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			// user with this email doesn't exist; we need to create a new user
			u, err = sess.CreateFacebookUser(params.Name, params.Email, params.FBUserID, params.AccessToken, params.Picture)
			if err != nil {
				// edge: facebook user not created
				logger.Error("[API] Failed to create FB user (email: %s) via Facebook authentication: %s", params.Email, err.Error())
				api_helper.SendErrorResponse(gc, 503, api_helper.ErrDatabase)
				return
			}

			// slack client message
			slackCli := slack.NewClient(config.GetString("slack.webhook_url"), "sulang")
			msg := fmt.Sprintf(":fire: New user, %s, has registered via Facebook (%s).", u.Name, u.Email)
			slackMsg := slack.NewMessage(config.GetString("slack.channel"), msg)
			if err := slackCli.Send(slackMsg); err != nil {
				logger.Error("Failed to send Slack message: %s", err.Error())
			}

			http.SetCookie(gc.Writer, cookie)
			xsrf := GenerateXSRFGuard(mt)
			bulkr := map[string]interface{}{
				"user": u,
				"xsrf": xsrf,
			}
			gc.Writer.Header().Set("X-Xsrf-Guard", xsrf)
			api_helper.SendCreatedObject(gc, bulkr, "/login/facebook")
			return
		}
		logger.Error("[API] Failed to authenticate FB user (email: %s) via Facebook authentication: %s", params.Email, err.Error())
		api_helper.SendErrorResponse(gc, 503, api_helper.ErrDatabase)
		return
	}
	// user with this email already exists; we need to check their access token
	// if accessToken is empty, we need to update it
	if u.FBUserID == "" {
		// update user document with access token
		uf := mongodb.UpdateFields{}
		uf.Set("FBAccessToken", params.AccessToken)
		uf.Set("FBUserID", params.FBUserID)
		uf.Set("S3ProfileImage", false)

		u, err = sess.UpdateUser(u.ID, uf)
		if err != nil {
			// edge: facebook user not created
			logger.Error("[API] Failed to authenticate user (email: %s) via Facebook authentication: %s", params.Email, err.Error())
			api_helper.SendErrorResponse(gc, 503, api_helper.ErrDatabase)
			return
		}
		http.SetCookie(gc.Writer, cookie)
		xsrf := GenerateXSRFGuard(mt)
		bulkr := map[string]interface{}{
			"user": u,
			"xsrf": xsrf,
		}
		gc.Writer.Header().Set("X-Xsrf-Guard", xsrf)
		api_helper.SendCreatedObject(gc, bulkr, "/login/facebook")
		return
	}
	// access token is not empty; they are a valid user
	// compare access tokens
	if u.FBUserID != params.FBUserID {
		logger.Error("[API] Failed to authenticate user (email: %s) via Facebook authentication: %s", params.Email, api_helper.ErrInvalidFBAccessToken)
		api_helper.SendErrorResponse(gc, 403, api_helper.ErrInvalidFBAccessToken)
		return
	}

	// otherwise, params match, issue cookie
	http.SetCookie(gc.Writer, cookie)
	xsrf := GenerateXSRFGuard(mt)
	bulkr := map[string]interface{}{
		"user": u,
		"xsrf": xsrf,
	}
	gc.Writer.Header().Set("X-Xsrf-Guard", xsrf)
	api_helper.SendCreatedObject(gc, bulkr, "/login/facebook")
}

// HandleLogout exported
func HandleLogout(gc *gin.Context) {
	cookie := http.Cookie{
		Name:     AuthCookieName,
		Value:    "",
		Path:     "/api",
		Expires:  time.Now().AddDate(-1, 0, 0),
		MaxAge:   0,
		HttpOnly: true,
	}
	http.SetCookie(gc.Writer, &cookie)
	api_helper.SendNoContent(gc)
}

// init is the main init for Google login
func init() {
	rand.Seed(time.Now().UnixNano())
	chars := []byte("0123456789ABCDEF")
	rand.Shuffle(len(chars), func(i, j int) {
		chars[i], chars[j] = chars[j], chars[i]
	})
	randomState = string(chars)
}

// HandleGoogleCode provides the UI with a redirect URL.
func HandleGoogleCode(gc *gin.Context) {
	url := googleOAuthConfig.AuthCodeURL(randomState)
	api_helper.SendRequestedObject(gc, url)
}

// HandleLoginWithGoogle is the main API handler for Google authentication.
func HandleLoginWithGoogle(gc *gin.Context) {
	var params struct {
		Code  string `form:"code" binding:"required"`
		State string `form:"state" binding:"required"`
	}

	if gc.Bind(&params) != nil {
		return
	}

	if params.State != randomState {
		logger.Error("[API] Failed to authenticate user via Google authentication: %s", "invalid state parameter")
		api_helper.SendErrorResponse(gc, 403, "invalid state parameter")
		return
	}

	// extract code and exchange for token
	token, err := googleOAuthConfig.Exchange(oauth2.NoContext, params.Code)
	if err != nil {
		logger.Error("[API] Failed to authenticate user via Google authentication: %s", err.Error())
		api_helper.SendErrorResponse(gc, 400, "could not get token")
		return
	}

	// fetch user information from Google
	resp, err := http.Get("https://www.googleapis.com/oauth2/v2/userinfo?access_token=" + token.AccessToken)
	if err != nil {
		logger.Error("[API] Failed to authenticate user via Google authentication: %s", err.Error())
		api_helper.SendErrorResponse(gc, 500, "could not get user info from google")
		return
	}
	defer resp.Body.Close()

	content, err := ioutil.ReadAll(resp.Body)
	if err != nil {
		logger.Error("[API] Failed to authenticate user via Google authentication: %s", err.Error())
		api_helper.SendErrorResponse(gc, 500, "could not get user info from google")
		return
	}

	var gUserInfo GoogleUserInfo
	err = json.Unmarshal(content, &gUserInfo)
	if err != nil {
		logger.Error("[API] Failed to authenticate user via Google authentication: %s", err.Error())
		api_helper.SendErrorResponse(gc, 500, "could not parse user info from google")
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()
	u, err := sess.FindUserByEmail(gUserInfo.Email)

	h := authtoken.NewHandler(config.GetString("api.auth_secret"))

	if err != nil {
		// if user with this email doesn't exist, create one
		if err == mongodb.ErrorNotFound {
			// create a user
			u, err = sess.CreateGoogleUser(gUserInfo.Name, gUserInfo.Email, gUserInfo.ID, gUserInfo.Picture)
			if err != nil {
				logger.Error("[API] Failed to authenticate user via Google authentication: %s", err.Error())
				api_helper.SendErrorResponse(gc, 503, api_helper.ErrDatabase)
				return
			}

			// slack client message
			slackCli := slack.NewClient(config.GetString("slack.webhook_url"), "sulang")
			msg := fmt.Sprintf(":fire: New user, %s, has registered via Google (%s).", u.Name, u.Email)
			slackMsg := slack.NewMessage(config.GetString("slack.channel"), msg)
			if err := slackCli.Send(slackMsg); err != nil {
				logger.Error("Failed to send Slack message: %s", err.Error())
			}

			// if creation successful, set cookie, xsrf guard, and send 201 response
			payload := u.Email
			mt := h.Generate(payload)

			// initialize cookie
			cookie := &http.Cookie{
				Name:     AuthCookieName,
				Value:    mt,
				Path:     "/api",
				HttpOnly: true,
				MaxAge:   MaxOperatorAuthCookieAge,
			}

			if config.GetBool("api.secure_cookies") {
				cookie.Secure = true
				// Normally et SameSite to None since frontend runs on a different host.
				// But only if Secure is true; or the browser will reject the cookie.
				cookie.SameSite = http.SameSiteNoneMode
			}
			// pre-generate xsrf guard
			xsrf := GenerateXSRFGuard(mt)
			// pre-set authinfo
			authInfo := gin.H{
				"email":    gUserInfo.Email,
				"domain":   gUserInfo.Domain,
				"id":       gUserInfo.ID,
				"picture":  gUserInfo.Picture,
				"verified": gUserInfo.Verified,
				"token":    "ISSUED", // For security, keep the actual cookie away from here.
				"xsrf":     xsrf,
			}

			http.SetCookie(gc.Writer, cookie)
			gc.Writer.Header().Set("X-Xsrf-Guard", xsrf)
			api_helper.SendRequestedObject(gc, authInfo)
			return
		}
		// database error
		logger.Error("[API] Failed to authenticate user via Google authentication: %s", err.Error())
		api_helper.SendErrorResponse(gc, 503, api_helper.ErrDatabase)
		return
	}
	payload := u.Email
	mt := h.Generate(payload)

	// initialize cookie
	cookie := &http.Cookie{
		Name:     AuthCookieName,
		Value:    mt,
		Path:     "/api",
		HttpOnly: true,
		MaxAge:   MaxOperatorAuthCookieAge,
	}

	if config.GetBool("api.secure_cookies") {
		cookie.Secure = true
		// Normally et SameSite to None since frontend runs on a different host.
		// But only if Secure is true; or the browser will reject the cookie.
		cookie.SameSite = http.SameSiteNoneMode
	}
	// pre-generate xsrf guard
	xsrf := GenerateXSRFGuard(mt)
	// pre-set authinfo
	authInfo := gin.H{
		"email":    gUserInfo.Email,
		"domain":   gUserInfo.Domain,
		"id":       gUserInfo.ID,
		"picture":  gUserInfo.Picture,
		"verified": gUserInfo.Verified,
		"token":    "ISSUED", // For security, keep the actual cookie away from here.
		"xsrf":     xsrf,
	}

	// if err is nil, then the user exists; update their google ID
	uf := mongodb.UpdateFields{}
	uf.Set("GoogleUserID", gUserInfo.ID)
	uf.Set("S3ProfileImage", false)
	u, err = sess.UpdateUser(u.ID, uf)

	http.SetCookie(gc.Writer, cookie)
	gc.Writer.Header().Set("X-Xsrf-Guard", xsrf)
	api_helper.SendRequestedObject(gc, authInfo)
}

// AuthByPasswordChange handles user authentication via password change.
// This includes updates to the ginContext.
func AuthByPasswordChange(ctx *gin.Context) {
	var params struct {
		Email       string `json:"email" form:"email" binding:"required"`
		OldPassword string `json:"oldPassword" form:"oldPassword" binding:"required"`
		NewPassword string `json:"newPassword" form:"newPassword" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	email := utils.NormalizeEmailAddr(params.Email)
	if email == "" {
		logger.Error("[API] Failed to authenticate user via password change authentication: Invalid Email: %s", params.Email)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidEmail)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	u, err := sess.FindUserByEmail(email)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to authenticate user via password change authentication: Uknown Email: %s", params.Email)
			api_helper.SendErrorResponse(ctx, 403, api_helper.ErrUnknownEmail)
		} else {
			logger.Error("[API] Failed to authenticate user via password change authentication: %s", err.Error())
			api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		}
		return
	}

	if u.GoogleUserID != "" {
		logger.Error("[API] Failed to authenticate user [%d] via password change authentication: Google User.", u.ID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrGoogleAuthenticatedUser)
		return
	}

	if u.FBUserID != "" {
		logger.Error("[API] Failed to authenticate user [%d] via password change authentication: Facebook User.", u.ID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrFacebookAuthenticatedUser)
		return
	}

	if !u.CheckPassword(params.OldPassword) {
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrIncorrectPassword)
		return
	}

	if err := utils.ValidatePassword(params.NewPassword); err != nil {
		api_helper.SendErrorResponse(ctx, 403, err.Error())
		return
	}

	var passwordSerial uint32
	passwordSerial, err = sess.UpdateUserPassword(u.ID, params.NewPassword)
	if err != nil {
		logger.Error("[API] Failed to authenticate user [%d] via password change authentication: %s", u.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	u.PasswordSerial = passwordSerial

	cc := GetClientContext(ctx)
	// set user with new password
	cc.SetUser(u)

	// TODO: return some sort of valuable response to the frontend
	api_helper.SendNoContent(ctx)
}
