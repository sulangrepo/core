package api

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/sulangrepo/core/backend/internal/api_helper"
	"github.com/sulangrepo/core/backend/internal/authtoken"
	"github.com/sulangrepo/core/backend/internal/config"
	"github.com/sulangrepo/core/backend/internal/logger"
	"github.com/sulangrepo/core/backend/internal/mongodb"
)

// AuthCookieVersion exported
const (
	AuthCookieName           = "sulang"
	AuthCookieVersion        = "v1"
	MaxOperatorAuthCookieAge = 2592000 // seconds
)

// ErrorTokenFormat exported
var (
	ErrorTokenFormat = errors.New("[AuthToken] invalid token format")
)

func getTimestampedDigest(payload string, timestamp int64) string {
	key := []byte(config.GetString("sulang.auth_secret"))
	hmacHash := hmac.New(sha256.New224, key)
	message := AuthCookieVersion + "|" + payload + "|" + strconv.FormatInt(timestamp, 10)
	hmacHash.Write([]byte(message))
	hexDigest := hex.EncodeToString(hmacHash.Sum(nil))
	return hexDigest
}

// GenerateXSRFGuard generates the guard digest for storage.
func GenerateXSRFGuard(authToken string) string {
	key := []byte(config.GetString("sulang.auth_secret"))
	hmacHash := hmac.New(sha256.New224, key)
	hmacHash.Write([]byte(authToken))
	hexDigest := hex.EncodeToString(hmacHash.Sum(nil))
	return hexDigest
}

// HandleUserToken the user token authentication based on the payload.
func HandleUserToken(cc *ClientContext, fields *authtoken.TokenFields) {
	// Check against database.
	sess := mongodb.NewSession()
	defer sess.Close()

	user, err := sess.FindUserByEmail(fields.Payload)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Debug("[Authenticator] user %s not found", fields.Payload)
			api_helper.SendErrorResponse(cc.ginContext, 403, api_helper.ErrPermissionDenied)
			cc.ginContext.Abort()
		} else {
			logger.Error("[Authenticator] database error: %s", err.Error())
			api_helper.SendErrorResponse(cc.ginContext, 503, api_helper.ErrDatabase)
			cc.ginContext.Abort()
		}
		return
	}
	cc.SetUser(user)
}

// AuthMiddleWare is the main middleware handler
func AuthMiddleWare(gc *gin.Context) {
	cc := NewClientContext(gc)
	cookie, err := gc.Request.Cookie(AuthCookieName)
	if err != nil {
		logger.Debug("[Authenticator] No auth cookie")
		return
	}

	xsrfGuard := gc.Request.Header.Get("X-Xsrf-Guard")
	if xsrfGuard == "" {
		logger.Debug("[Authenticator] No XSRF guard")
		return
	}
	if xsrfGuard != GenerateXSRFGuard(cookie.Value) {
		logger.Debug("[Authenticator] Invalid XSRF guard")
		return
	}
	handler := authtoken.NewHandler(config.GetString("api.auth_secret"))
	fields, err := handler.ParseAndValidate(cookie.Value)
	if err != nil {
		logger.Debug("[Authenticator] Invalid Token: %v", err)
	}

	HandleUserToken(cc, fields)
}
