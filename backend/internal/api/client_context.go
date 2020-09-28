package api

import (
	"fmt"

	"github.com/aws/aws-sdk-go/aws/session"
	"github.com/gin-gonic/gin"
	"github.com/sulangrepo/core/backend/internal/api_helper"
	"github.com/sulangrepo/core/backend/internal/mongodb"
)

const (
	ginContextKey = "sulang.client_context"
)

// ClientContext stores relevant authentication context information.
type ClientContext struct {
	ginContext *gin.Context
	hasAuth    bool
	user       *mongodb.User
	sess       *session.Session
	token      string
}

// NewClientContext is a wrapper around ginContext, and handles clientContext setting.
func NewClientContext(ginContext *gin.Context) *ClientContext {
	ctx := &ClientContext{
		ginContext: ginContext,
		hasAuth:    false,
	}

	ginContext.Set(ginContextKey, ctx)
	return ctx
}

// GetClientContext fetches client context.
func GetClientContext(ginContext *gin.Context) *ClientContext {
	v, ok := ginContext.Get(ginContextKey)
	if !ok {
		return NewClientContext(ginContext) // give an empty context
	}
	return v.(*ClientContext)
}

// String exported
func (ctx *ClientContext) String() string {
	if !ctx.hasAuth {
		return "anonymous client"
	}

	if ctx.user != nil {
		return fmt.Sprintf("user #%d", ctx.user.ID)
	}

	return "unknown"
}

// HasAuth checks authentication in context.
func (ctx *ClientContext) HasAuth() bool {
	return ctx.hasAuth
}

// SetUser sets user context.
func (ctx *ClientContext) SetUser(user *mongodb.User) {
	ctx.user = user
	ctx.hasAuth = true
}

// CheckHasAuth checks context auth.
func (ctx *ClientContext) CheckHasAuth() bool {
	if ctx.hasAuth {
		return true
	}

	api_helper.SendErrorResponse(ctx.ginContext, 403, api_helper.ErrUnauthenticatedClient)
	return false
}

// CheckStandardUser checks basic context attributes.
func (ctx *ClientContext) CheckStandardUser() *mongodb.User {
	if !ctx.CheckHasAuth() {
		return nil
	}
	if ctx.user == nil {
		api_helper.SendErrorResponse(ctx.ginContext, 403, api_helper.ErrPermissionDenied)
		return nil
	}
	return ctx.user
}

// CheckPremiumUser checks premium member context attributes.
func (ctx *ClientContext) CheckPremiumUser() bool {
	if !ctx.CheckHasAuth() {
		return false
	}
	if ctx.user == nil {
		return false
	}
	if !ctx.user.Premium {
		return false
	}
	return true
}
