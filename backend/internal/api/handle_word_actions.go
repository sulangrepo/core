package api

import (
	"strconv"

	"github.com/gin-gonic/gin"
	api_helper "github.com/sulangrepo/core/backend/internal/api_helper"
	"github.com/sulangrepo/core/backend/internal/logger"
	"github.com/sulangrepo/core/backend/internal/mongodb"
	"github.com/sulangrepo/core/backend/internal/utils"
)

// CreateWordAction handles creating a word action for a user.
func CreateWordAction(ctx *gin.Context) {
	var params struct {
		Word *mongodb.Word `form:"word" binding:"required"`
	}
	if ctx.Bind(&params) != nil {
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	cc := GetClientContext(ctx)

	stdusr := cc.CheckStandardUser()
	if stdusr == nil {
		return
	}
	// parse user id
	userID, err := strconv.ParseUint(ctx.Params.ByName("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to create word action for user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}
	// get word
	if params.Word == nil {
		logger.Error("[API] Failed to create word action for user [%d]: %s (word: %s)", cc.user.ID, api_helper.ErrInvalidWord, params.Word)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidWord)
		return
	}
	wu := mongodb.UpdateFields{}
	// locate word
	w, err := sess.FindWord(params.Word.ID)
	if err != nil {
		logger.Error("[API] Failed to create word action for user [%d]: %s (word: %s)", cc.user.ID, api_helper.ErrWordNotFound, params.Word)
		api_helper.SendErrorResponse(ctx, 404, api_helper.ErrWordNotFound)
		return
	}

	// update word to include new favorite
	wu.Set("Favorites", w.Favorites+1)
	_, err = sess.UpdateWord(w.ID, wu)
	if err != nil {
		logger.Error("[API] Failed to update word for user [%d]: %s", cc.user.ID, err.Error())
		if err == mongodb.ErrorNotFound {
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
		} else {
			api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		}
		return
	}
	// create user action
	wa, err := sess.CreateUserWordAction(userID, params.Word)
	if err != nil {
		logger.Error("[API] Failed to create word action for user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	api_helper.SendRequestedObject(ctx, wa)
}

// FindWordAction finds a word action belonging to a user.
func FindWordAction(ctx *gin.Context) {

	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to find word action for user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	wordID, err := strconv.ParseUint(ctx.Params.ByName("wordId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to find word action for user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidWordID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	stdusr := cc.CheckStandardUser()
	if stdusr == nil {
		return
	}

	wa, err := sess.FindWordAction(userID, wordID)
	if err != nil {
		logger.Error("[API] Failed to find word action for user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	api_helper.SendRequestedObject(ctx, wa)
}

// FindWordActions handles lookup of a user's word actions.
func FindWordActions(ctx *gin.Context) {

	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to find word actions for user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	stdusr := cc.CheckStandardUser()
	if stdusr == nil {
		return
	}

	waset, err := sess.FindWordActions(userID)
	if err != nil {
		logger.Error("[API] Failed to find word actions for user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	api_helper.SendRequestedObject(ctx, waset)
}

// UpdateWordAction handles update of a user's word action.
func UpdateWordAction(ctx *gin.Context) {

	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to update word action for user [%d]: (User ID error) %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	wordID, err := strconv.ParseUint(ctx.Params.ByName("wordId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to update word action for user [%d]: (Word ID error) %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidWordID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	stdusr := cc.CheckStandardUser()
	if stdusr == nil {
		return
	}

	var params struct {
		Favorited *bool  `json:"favorited"`
		Comment   string `json:"comment"`
	}

	if ctx.Bind(&params) != nil {
		return
	}
	// make sure word exists
	w, err := sess.FindWord(wordID)
	if err != nil {
		logger.Error("[API] Failed to update word action for user [%d]: (User ID error) %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 404, api_helper.ErrWordNotFound)
		return
	}

	wa, err := sess.FindWordAction(userID, wordID)
	if err != nil {
		logger.Error("[API] Failed to update word action for user [%d]: (User ID error) %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 404, api_helper.ErrWordActionNotFound)
		return
	}
	u := mongodb.UpdateFields{}
	wu := mongodb.UpdateFields{}

	// if favorited and user is making a change to their word action:
	if params.Favorited != nil && *params.Favorited != wa.Favorited {
		// update word action
		u.Set("Favorited", *params.Favorited)
		// if true
		if *params.Favorited {
			// increase words total favorite count
			wu.Set("Favorites", w.Favorites+1)
		} else {
			// decrease words favorite count
			wu.Set("Favorites", w.Favorites-1)
		}
	}

	comment := utils.NormalizeString(params.Comment)
	if comment != "" {
		wu.Set("Comment", comment)
	}
	// update word
	_, err = sess.UpdateWord(wordID, wu)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to update word action for user [%d]: (User ID error) %s", cc.user.ID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
		} else {
			logger.Error("[API] Failed to update word action for user [%d]: (User ID error) %s", cc.user.ID, err.Error())
			api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		}
		return
	}
	// update word action

	_, err = sess.UpdateWordAction(userID, wordID, u)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to update word action for user [%d]: (User ID error) %s", cc.user.ID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
		} else {
			logger.Error("[API] Failed to update word action for user [%d]: (User ID error) %s", cc.user.ID, err.Error())
			api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		}
		return
	}

	api_helper.SendNoContent(ctx)
}
