package api

import (
	"fmt"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/sulangrepo/core/nimbus/internal/api_helper"
	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
)

// CreatePlaylist handles user playlist creation.
func CreatePlaylist(ctx *gin.Context) {
	var params struct {
		UserID  uint64         `form:"userId" binding:"required"`
		Name    string         `form:"name" binding:"required"`
		WordSet []mongodb.Word `form:"wordSet" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	cc := GetClientContext(ctx)

	if params.Name == "" {
		logger.Error("[API] Failed to create playlist for user[%d]: %s", params.UserID, api_helper.ErrPlaylistNameTooShort)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrPlaylistNameTooShort)
		return
	}
	u, err := sess.GetUser(params.UserID)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to create playlist for user[%d]: %s", params.UserID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
		logger.Error("[API] Failed to create playlist for user[%d]: %s", params.UserID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	// ACL check on user match
	if u.ID != cc.user.ID {
		logger.Error("[API] Failed to create playlist for user[%d]. User ID [%d] not the same as context ID [%d].", params.UserID, params.UserID, cc.user.ID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInsufficientAuth)
		return
	}

	// if non-premium
	if !cc.CheckPremiumUser() {
		// limit amount of words in a playlist to 10
		if len(params.WordSet) > 10 {
			api_helper.SendErrorResponse(ctx, 403, api_helper.ErrLimitWordPlaylistCount)
			return
		}

		up, err := sess.GetUserPlaylists(cc.user.ID)
		if err != nil {
			if err == mongodb.ErrorNotFound {
				logger.Error("[API] Failed to lookup playlists for user[%d]: %s", params.UserID, err.Error())
				api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
				return
			}
			logger.Error("[API] Failed to lookup playlists for user[%d]: %s", params.UserID, err.Error())
			api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
			return
		}
		// limit total playlist count to 2
		if len(up) > 2 {
			api_helper.SendErrorResponse(ctx, 403, api_helper.ErrLimitPlaylistCount)
			return
		}
	}

	p, err := sess.CreatePlaylist(u.ID, params.Name, params.WordSet)
	if err != nil {
		logger.Error("[API] Failed to lookup playlists for user[%d]: %s", params.UserID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendCreatedObject(ctx, p, fmt.Sprintf("/playlists/%d", p.ID))
}

// FindUserPlaylists fetches all user playlists.
func FindUserPlaylists(ctx *gin.Context) {

	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Param("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to lookup playlists for user[%d]: ID parsing: %s", cc.user.ID, err.Error())
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	u, err := sess.GetUser(userID)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to lookup playlists for user[%d]: %s", cc.user.ID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
	}
	if u != nil {
		up, err := sess.GetUserPlaylists(u.ID)
		if err != nil {
			logger.Error("[API] Failed to lookup playlists for user[%d]: %s", cc.user.ID, err.Error())
			api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
			return
		}
		api_helper.SendRequestedObject(ctx, up)
	}
}

// FindAllPlaylists (Premium Feature not currently used).
func FindAllPlaylists(ctx *gin.Context) {

	sess := mongodb.NewSession()
	defer sess.Close()

	cc := GetClientContext(ctx)

	if !cc.CheckPremiumUser() {
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrNonPremiumUser)
		return
	}

	ap, err := sess.GetAllPlaylists()
	if err != nil {
		logger.Error("[API] Failed to lookup all playlists for user[%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	api_helper.SendRequestedObject(ctx, ap)
}

// FindPlaylist fetches a single user playlist.
func FindPlaylist(ctx *gin.Context) {

	cc := GetClientContext(ctx)

	id, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to lookup playlist for user[%d]: ID parsing: %s", cc.user.ID, err.Error())
		return
	}
	sess := mongodb.NewSession()
	defer sess.Close()

	p, err := sess.GetPlaylist(id, cc.user.Premium)
	if err != nil {
		logger.Error("[API] Failed to lookup playlist [%d] for user[%d]: ID parsing: %s", id, cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	api_helper.SendRequestedObject(ctx, p)
}

// UpdatePlaylist updates attributes for a user's playlist.
func UpdatePlaylist(ctx *gin.Context) {
	var params struct {
		Name                        string                       `json:"name"`
		WordSet                     *[]mongodb.Word              `json:"wordSet"`
		TotalFlashcardAttempts      *uint64                      `json:"totalFCAttempts"`
		TotalMultipleChoiceAttempts *uint64                      `json:"totalMCAttempts"`
		TotalWordFlipAttempts       *uint64                      `json:"totalWFAttempts"`
		AvgFlashcardAccuracy        *float64                     `json:"avgFCAccuracy"`
		AvgMultipleChoiceAccuracy   *float64                     `json:"avgMCAccuracy"`
		BestWordFlipCompletiontime  *float64                     `json:"bestWFCompletionTime"`
		WordAccuracySet             *[]mongodb.WordAccuracyScore `json:"wordAccuracyScore"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	id, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to update playlist for user[%d]: ID parsing: %s", cc.user.ID, err.Error())
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	u := mongodb.UpdateFields{}

	p, err := sess.GetPlaylist(id, cc.user.Premium)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to update playlist for user[%d]: %s", cc.user.ID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrPlaylistNotFound)
			return
		}
	}

	// ACL check on user match
	if p != nil {

		if p.UserID != cc.user.ID {
			api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInsufficientAuth)
			return
		}
		// if non-premium
		if !cc.user.Premium {
			// limit amount of words in a playlist to 10
			if params.WordSet != nil {
				if len(*params.WordSet) > 10 {
					api_helper.SendErrorResponse(ctx, 403, api_helper.ErrLimitWordPlaylistCount)
					return
				}
			}
		}

		if params.Name != "" {
			u.Set("Name", params.Name)
		}

		if params.WordSet != nil {
			u.Set("WordSet", *params.WordSet)

			for _, ws := range *params.WordSet {
				included := false
				for _, ows := range p.WordAccuracySet {
					if ws.ID == ows.ID {
						included = true
					}
				}
				if !included {
					p.WordAccuracySet = append(p.WordAccuracySet, mongodb.WordAccuracyScore{
						ID:              ws.ID,
						AverageAccuracy: 0.0,
					})
				}
			}
			u.Set("WordAccuracyScore", p.WordAccuracySet)
		}
		if params.TotalFlashcardAttempts != nil {
			u.Set("TotalFCAttempts", *params.TotalFlashcardAttempts)
		}
		if params.TotalMultipleChoiceAttempts != nil {
			u.Set("TotalMCAttempts", *params.TotalMultipleChoiceAttempts)
		}
		if params.TotalWordFlipAttempts != nil {
			u.Set("TotalWFAttempts", *params.TotalWordFlipAttempts)
		}
		if params.AvgFlashcardAccuracy != nil {
			u.Set("AvgFCAccuracy", *params.AvgFlashcardAccuracy)
		}
		if params.AvgMultipleChoiceAccuracy != nil {
			u.Set("AvgMCAccuracy", *params.AvgMultipleChoiceAccuracy)
		}
		if params.BestWordFlipCompletiontime != nil {
			u.Set("BestWFCompletionTime", *params.BestWordFlipCompletiontime)
		}
		if params.WordAccuracySet != nil {
			u.Set("WordAccuracyScore", *params.WordAccuracySet)
		}

		_, err = sess.UpdatePlaylist(id, u)

		if err == mongodb.ErrorDuplicateKey {
			logger.Error("[API] Failed to update playlist for user[%d]: %v", cc.user.ID, err)
			api_helper.SendErrorResponse(ctx, 503, mongodb.ErrorDuplicateKey.Error())
			return
		}

		if err != nil {
			logger.Error("[API] Failed to update playlist for user[%d]: %v", cc.user.ID, err)
			api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
			return
		}

		api_helper.SendNoContent(ctx)
	}
}

// DeletePlaylist handles deletion of a single playlist.
func DeletePlaylist(ctx *gin.Context) {

	cc := GetClientContext(ctx)

	id, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil {
		logger.Error("Failed to delete playlist for user[%d]: %v", cc.user.ID, err)
		return
	}
	sess := mongodb.NewSession()
	defer sess.Close()

	err = sess.DeletePlaylist(id)
	if err != nil {
		logger.Error("Failed to delete playlist for user[%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendNoContent(ctx)
}
