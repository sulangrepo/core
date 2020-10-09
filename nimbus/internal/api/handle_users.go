package api

import (
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	api_helper "github.com/sulangrepo/core/nimbus/internal/api_helper"
	"github.com/sulangrepo/core/nimbus/internal/authtoken"
	"github.com/sulangrepo/core/nimbus/internal/config"
	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
	"github.com/sulangrepo/core/nimbus/internal/ses"
	"github.com/sulangrepo/core/nimbus/internal/slack"
	utils "github.com/sulangrepo/core/nimbus/internal/utils"
)

const (
	twentyFourHours = time.Hour * 24
)

// CreateUser handles user creation.
func CreateUser(ctx *gin.Context) {
	var params struct {
		Name     string `form:"name" binding:"required"`
		Email    string `form:"email" binding:"required"`
		Password string `form:"password" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	email := utils.NormalizeEmailAddr(params.Email)
	if email == "" {
		logger.Error("[API] Failed to create user: Invalid Email: %s", params.Email)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidEmail)
		return
	}

	err := sess.CheckEmailAvailability(email)
	if err != nil {
		if err == mongodb.ErrorDuplicateKey {
			logger.Error("[API] Failed to create user: Email Taken: %s", params.Email)
			api_helper.SendErrorResponse(ctx, 409, api_helper.ErrEmailAlreadyTaken)
			return
		}

		logger.Error("[API] Failed to create user: %s", err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	u, err := sess.CreateUser(email, params.Password, params.Name)
	if err != nil {
		logger.Error("[API] Failed to create user (email: %s): %s", params.Email, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	// slack client message
	slackCli := slack.NewClient(config.GetString("slack.webhook_url"), "sulang")
	msg := fmt.Sprintf(":fire: New user, %s, has registered.", u.Email)
	slackMsg := slack.NewMessage(config.GetString("slack.channel"), msg)
	if err := slackCli.Send(slackMsg); err != nil {
		logger.Error("Failed to send Slack message: %s", err.Error())
	}
	// authenticate
	h := authtoken.NewHandler(config.GetString("sulang.auth_secret"))
	mt := h.Generate(u.Email)
	expiry := time.Now().Local().Add(time.Hour * 10)
	// set cookie with token
	cookie := &http.Cookie{
		Name:     AuthCookieName,
		Value:    mt,
		Path:     "/api",
		Expires:  expiry,
		HttpOnly: true,
		Secure:   config.GetBool("api.secure_cookies"),
		MaxAge:   MaxOperatorAuthCookieAge,
	}

	if cookie.Secure {
		cookie.SameSite = 4
	}
	http.SetCookie(ctx.Writer, cookie)
	xsrf := GenerateXSRFGuard(mt)
	uData := map[string]interface{}{
		"user": u,
		"xsrf": xsrf,
	}
	api_helper.SendCreatedObject(ctx, uData, fmt.Sprintf("/users/%d", u.ID))
}

// FindUser performs lookup of a single user by ID.
func FindUser(ctx *gin.Context) {
	id, err := strconv.ParseUint(ctx.Param("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to lookup user by ID: ID Parsing: %s", err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	// ACL check
	cc := GetClientContext(ctx)

	if cc.user.ID != id {
		logger.Error("[POTENTIAL XSRF]: [API] Failed to lookup user by ID [%d]: Context mismatch: %d", id, cc.user.ID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInsufficientAuth)
		return
	}

	u, err := sess.GetUser(id)
	if err != nil {
		logger.Error("[API] Failed to lookup user by ID [%d]: %s", id, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendRequestedObject(ctx, u)
}

// FindUserByEmail handles lookup of a single user by email.
func FindUserByEmail(ctx *gin.Context) {
	email := ctx.Param("userEmail")

	sess := mongodb.NewSession()
	defer sess.Close()

	cc := GetClientContext(ctx)

	// ACL check
	if cc.user.Email != email {
		logger.Error("[POTENTIAL XSRF]: [API] Failed to find user [%s] by email: %s", email, cc.user.Email)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInsufficientAuth)
		return
	}

	w, err := sess.FindUserByEmail(email)
	if err != nil {
		logger.Error("[API] Failed to find user [%s] by email: %s", email, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	api_helper.SendRequestedObject(ctx, w)
}

// UpdateUser handles update of user attributes.
func UpdateUser(ctx *gin.Context) {
	fmt.Println("INVOKING UPDATE HANDLER")
	var params struct {
		Age                    uint64   `json:"age"`
		Name                   string   `json:"name"`
		Country                uint64   `json:"country"`
		Gender                 string   `json:"gender"`
		Learning               []string `json:"learning"`
		Native                 string   `json:"native"`
		Username               string   `json:"username"`
		ProfileImage           string   `json:"profileImage"`
		Suspended              *bool    `json:"suspended"`
		WordFlipGamesRemaining *uint64  `json:"wordFlipGamesRemaining"`
		IncreaseAudioPlays     *bool    `json:"increaseAudioPlays"`
		StripeID               string   `json:"stripeId"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	fmt.Println("INVOKING UPDATE HANDLER")
	fmt.Println(params.StripeID)

	cc := GetClientContext(ctx)

	id, err := strconv.ParseUint(ctx.Param("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to update user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	if cc.user.ID != id {
		logger.Error("[POTENTIAL XSRF]: [API] Failed to update user [%d]: Context %d", id, cc.user.ID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInsufficientAuth)
		return
	}

	u := mongodb.UpdateFields{}

	user, err := sess.GetUser(id)
	if err != nil {
		logger.Error("[API] Failed to update user [%d]: %s", id, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	// handle premium features
	if !user.Premium {

		if params.WordFlipGamesRemaining != nil {
			u.Set("WordFlipGamesRemaining", params.WordFlipGamesRemaining)
		}

		if params.IncreaseAudioPlays != nil {
			if user.AudioPlays.Timestamp.IsZero() {
				u.Set("AudioPlays", 1)
			} else {
				if user.AudioPlays.AudioPlays >= 10 {
					// clear their plays and let them listen
					// if user is attempting unauthorized audio play
					if time.Now().Sub(user.AudioPlays.Timestamp) < twentyFourHours {
						api_helper.SendErrorResponse(ctx, 403, api_helper.ErrLimitedAudioPlays)
						return
					}
					u.Set("AudioPlays", 1)
				} else {
					// update their plays
					u.Set("AudioPlays", user.AudioPlays.AudioPlays+1)
				}
			}
		}
	} else {
		// update their plays for stats
		u.Set("AudioPlays", user.AudioPlays.AudioPlays+1)
	}

	if params.Age != 0 {
		u.Set("Age", params.Age)
	}

	if params.Name != "" {
		u.Set("Name", params.Name)
	}

	if params.Country != 0 {
		u.Set("Country", params.Country)
	}

	if params.Gender != "" {
		u.Set("Gender", params.Gender)
	}

	if params.StripeID != "" {
		u.Set("StripeID", params.StripeID)
	}

	if params.Learning != nil {
		sl := config.GetStringSlice("api.supportedLanguageCodes")
		learningExists := true
		// if the user isn't premium and trying to add a second learning language
		if !cc.user.Premium && len(params.Learning) > 1 {
			api_helper.SendErrorResponse(ctx, 403, api_helper.ErrPremiumOnly)
			return
		}
		for _, l := range params.Learning {
			included := false
			for _, s := range sl {
				if s == l {
					included = true
				}
			}
			if !included {
				learningExists = false
			}
		}
		if !learningExists {
			api_helper.SendErrorResponse(ctx, 403, api_helper.ErrUnsupportedLanguage)
			return
		}
	}

	if len(params.Learning) != 0 {
		u["Learning"] = params.Learning
	}

	if user.NativeUpdated {
		// prevent update
	} else {
		if params.Native != "" {
			u.Set("Native", params.Native)
			// First time register on native language; send welcome email
			ses.SendWelcomeEmail(ctx, sess, params.Native, user)
		}
	}

	if params.Learning != nil && params.Native != "" {
		u.Set("StudiesVerified", true)
	}
	if params.Suspended != nil {
		u.Set("Suspended", *params.Suspended)
	}

	if params.ProfileImage != "" {
		u.Set("ProfileImage", params.ProfileImage)
	}

	if params.Username != "" && user.Username != params.Username {
		err := sess.CheckUsernameAvailibility(params.Username)
		if err != nil {
			if err == mongodb.ErrorDuplicateKey {
				api_helper.SendErrorResponse(ctx, 409, api_helper.ErrUsernameAlreadyTaken)
				return
			}
			logger.Error("[API] Failed to update user [%d]: %s", id, err.Error())
			api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
			return
		}
		u.Set("Username", params.Username)
	}
	_, err = sess.UpdateUser(id, u)
	if err != nil {
		if err == mongodb.ErrorDuplicateKey {
			logger.Error("[API] Failed to update user [%d]: %s", id, err.Error())
			api_helper.SendErrorResponse(ctx, 503, mongodb.ErrorDuplicateKey.Error())
			return
		}
		logger.Error("[API] Failed to update user [%d]: %s", id, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendNoContent(ctx)
}

// CheckUsernameAdjustmentAttempt handles validation of a username change request.
func CheckUsernameAdjustmentAttempt(ctx *gin.Context) {
	var params struct {
		Username string `json:"username"`
	}
	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	id, err := strconv.ParseUint(ctx.Param("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to update username for user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	// ACL check
	if cc.user.ID != id {
		logger.Error("[POTENTIAL XSRF]: [API] Failed to update username for user [%d]: Context %s", id, cc.user.ID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInsufficientAuth)
		return
	}

	user, err := sess.GetUser(id)
	if err != nil {
		logger.Error("[API] Failed to update username for user [%d]: Context %s", id, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	if user.Username == params.Username {
		api_helper.SendCreatedObject(ctx, map[string]interface{}{"valid": true}, fmt.Sprintf("/users/%d", user.ID))
		return
	}

	if params.Username != "" {
		err := sess.CheckUsernameAvailibility(params.Username)
		if err != nil {
			if err == mongodb.ErrorDuplicateKey {
				// not okay to use
				api_helper.SendErrorResponse(ctx, 409, api_helper.ErrUsernameAlreadyTaken)
				return
			}
			// database error
			logger.Error("[API] Failed to update username for user [%d]: Context %s", id, err.Error())
			api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
			return
		}
		// not taken, okay to use
		api_helper.SendCreatedObject(ctx, map[string]interface{}{"valid": true}, fmt.Sprintf("/users/%d", user.ID))
	}

}
