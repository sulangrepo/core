package api

import (
	"fmt"

	"github.com/gin-gonic/gin"
	"github.com/sulangrepo/core/nimbus/internal/api_helper"
	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
	"github.com/sulangrepo/core/nimbus/internal/utils"
)

// CreateTargetedWordFeedback creates user feedback for a given word.
func CreateTargetedWordFeedback(ctx *gin.Context) {
	var params struct {
		UserID             uint64 `form:"userId" binding:"required"`
		WordID             uint64 `form:"wordId" binding:"required"`
		SuggestedWord      string `form:"suggestedWord" binding:"required"`
		SuggestedDefNative string `form:"suggestedDefNative" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	cc := GetClientContext(ctx)
	// ACL checks
	if cc.user.ID != params.UserID {
		logger.Error("[API] Failed to generate feedback from user[%d]. User ID [%d] not the same as context ID [%d].", cc.user.ID, params.UserID, cc.user.ID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrUnauthenticatedClient)
		return
	}

	w, err := sess.FindWord(params.WordID)
	if err != nil {
		logger.Error("[API] Failed to generate feedback from user[%d]. Word lookup error: %v", cc.user.ID, err)
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	sw := utils.NormalizeString(params.SuggestedWord)

	if sw == "" {
		logger.Error("[API] Failed to generate feedback from user[%d]. Suggested word invalid: %s", cc.user.ID, params.SuggestedWord)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidWord)
		return
	}

	nd := utils.NormalizeString(params.SuggestedDefNative)
	if nd == "" {
		logger.Error("[API] Failed to generate feedback from user[%d]. Suggested definition invalid: %s", cc.user.ID, params.SuggestedDefNative)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidDefinition)
		return
	}

	err = sess.CheckPostability(params.UserID, params.WordID)
	if err != nil {
		logger.Error("[API] Failed to generate feedback from user[%d]: %v", cc.user.ID, err)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrDuplicateFeedback)
		return
	}

	wf, err := sess.CreateWordFeedback(w.ID, params.UserID, sw, nd)
	if err != nil {
		logger.Error("[API] Failed to generate feedback from user[%d]: %v", cc.user.ID, err)
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendCreatedObject(ctx, wf, fmt.Sprintf("/feedback/%d", wf.ID))
}

// CreateNewWordFeedback generates feedback from a user for a new word.
func CreateNewWordFeedback(ctx *gin.Context) {
	var params struct {
		UserID                    uint64 `form:"userId" binding:"required"`
		SuggestedWord             string `form:"suggestedWord" binding:"required"`
		SuggestedDefinitionNative string `form:"suggestedDefNative" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	sess := mongodb.NewSession()
	defer sess.Close()

	sw := utils.NormalizeString(params.SuggestedWord)
	if sw == "" {
		logger.Error("[API] Failed to generate feedback from user[%d]. Suggested word invalid: %s", cc.user.ID, params.SuggestedWord)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidWord)
		return
	}

	nd := utils.NormalizeString(params.SuggestedDefinitionNative)
	if nd == "" {
		logger.Error("[API] Failed to generate feedback from user[%d]. Suggested native definition invalid: %s", cc.user.ID, params.SuggestedDefinitionNative)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidDefinition)
		return
	}

	wf, err := sess.CreateNewWordFeedback(params.UserID, sw, nd, "")
	if err != nil {
		logger.Error("[API] Failed to generate feedback from user[%d]: %v", cc.user.ID, err)
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	api_helper.SendCreatedObject(ctx, wf, fmt.Sprintf("/feedback/%d", wf.ID))
}
