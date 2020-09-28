package api

import (
	"github.com/gin-gonic/gin"
	api_helper "github.com/sulangrepo/core/backend/internal/api_helper"
	"github.com/sulangrepo/core/backend/internal/logger"
	"github.com/sulangrepo/core/backend/internal/mongodb"
	"github.com/sulangrepo/core/backend/internal/ses"
)

func HandleEmailUnsubscriber(ctx *gin.Context) {
	var params struct {
		Token string `json:"token" form:"token" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	entity, err := ses.ParseVerificationToken(params.Token)
	if err != nil {
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidToken)
		return
	}

	if !entity.IsEmail() {
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidToken)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	u, err := sess.FindUserByEmail(entity.Email)
	if err != nil {
		logger.Error("[API] Failed to lookup user by Email [%s]: %s", entity.Email, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	ok, err := sess.MatchUserEmailNonce(u, entity.Nonce)
	if err != nil {
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	if !ok {
		logger.Debug("Verification nonce mismatch for user: %v", u)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidToken)
		return
	}

	// update user as unsubscribed
	uf := mongodb.UpdateFields{}
	uf.Set("EmailUnsubscribed", true)

	_, err = sess.UpdateUser(u.ID, uf)
	if err != nil {
		logger.Error("[API] Failed to update user [%d]: %s", u.ID, err.Error())
		if err == mongodb.ErrorDuplicateKey {
			api_helper.SendErrorResponse(ctx, 503, mongodb.ErrorDuplicateKey.Error())
			return
		}
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendNoContent(ctx)
}
