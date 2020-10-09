package api

import (
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/stripe/stripe-go/v71"
	"github.com/stripe/stripe-go/v71/checkout/session"
	"github.com/stripe/stripe-go/v71/customer"
	"github.com/stripe/stripe-go/v71/paymentmethod"
	"github.com/stripe/stripe-go/v71/setupintent"
	"github.com/stripe/stripe-go/v71/sub"
	"github.com/sulangrepo/core/nimbus/internal/api_helper"
	"github.com/sulangrepo/core/nimbus/internal/config"
	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
)

// CreatePayingCustomer creates a Stripe customer.
func CreatePayingCustomer(ctx *gin.Context) {
	var params struct {
		Email           string `form:"email" binding:"required"`
		PaymentMethodID string `form:"paymentMethodId" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	user, err := sess.FindUserByEmail(params.Email)
	if err != nil {
		logger.Error("[API] Failed to create paying customer from email [%s]: %s", params.Email, err.Error())
		if err == mongodb.ErrorNotFound {
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	if user.StripeID != "" {
		logger.Error("[API] Failed to create paying customer from email [%s]: %s", params.Email, api_helper.ErrAlreadyPremium)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrAlreadyPremium)
		return
	}

	stripe.Key = config.GetString("stripe.secret_key")

	customerParams := &stripe.CustomerParams{
		PaymentMethod: stripe.String(params.PaymentMethodID),
		Email:         stripe.String(params.Email),
		InvoiceSettings: &stripe.CustomerInvoiceSettingsParams{
			DefaultPaymentMethod: stripe.String(params.PaymentMethodID),
		},
	}

	customer, _ := customer.New(customerParams)

	u := mongodb.UpdateFields{}
	// set the customer ID, premium status, and 100 game attempts in MatchFlip
	u.Set("StripeID", customer.ID)
	u.Set("Premium", true)
	u.Set("WordFlipGamesRemaining", 100)
	_, err = sess.UpdateUser(user.ID, u)
	if err != nil {
		logger.Error("[API] Failed to update paying customer [%s] after creation: %s", params.Email, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendCreatedObject(ctx, customer, "/createPayingCustomer")
}

// CreateSubscription creates a Stripe subscription for a user's
//  Stripe customer account.
func CreateSubscription(ctx *gin.Context) {
	var params struct {
		CustomerID string `form:"customerId" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	items := []*stripe.SubscriptionItemsParams{
		{
			Plan: stripe.String(config.GetString("stripe.premium_plan_key")),
		},
	}

	stripeParams := &stripe.SubscriptionParams{
		Customer: stripe.String(params.CustomerID),
		Items:    items,
	}

	stripeParams.AddExpand("latest_invoice.payment_intent")
	subscription, err := sub.New(stripeParams)
	if err != nil {
		logger.Error("[API] Failed to create subscription for paying customer [%s]: %s", params.CustomerID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, err.Error())
		return
	}

	api_helper.SendCreatedObject(ctx, subscription, "/subscriptions")
}

// CreateAndSetupIntent handles Stripe's intent to pay on behalf of a user.
func CreateAndSetupIntent(ctx *gin.Context) {
	var params struct {
		CustomerID      string `form:"customerId" binding:"required"`
		PaymentMethodID string `form:"paymentMethodId" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	stripe.Key = config.GetString("stripe.secret_key")

	c, err := customer.Get(params.CustomerID, nil)
	if err != nil {
		logger.Error("[API] Failed to create setup intent for paying customer [%s]: Fetch user info err: %s", params.CustomerID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, err.Error())
		return
	}

	siParams := &stripe.SetupIntentParams{
		Customer: &c.ID,
		PaymentMethodTypes: []*string{
			stripe.String("card"),
		},
		PaymentMethod: &params.PaymentMethodID,
	}

	si, err := setupintent.New(siParams)
	if err != nil {
		logger.Error("[API] Failed to create setup intent for paying customer [%s]: Fetch user info err: %s", params.CustomerID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, err.Error())
		return
	}

	api_helper.SendCreatedObject(ctx, si, "/setupIntents")
}

// ConfirmSetupIntent handles confirmation of the intent setup
// on behalf of a Sulang user.
func ConfirmSetupIntent(ctx *gin.Context) {
	var params struct {
		SetupIntentID   string `form:"setupIntentId" binding:"required"`
		PaymentMethodID string `form:"paymentMethodId" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	stripe.Key = config.GetString("stripe.secret_key")

	sicParams := &stripe.SetupIntentConfirmParams{
		PaymentMethod: &params.PaymentMethodID,
	}

	sic, err := setupintent.Confirm(
		params.SetupIntentID,
		sicParams,
	)
	if err != nil {
		logger.Error("[API] Failed to confirm setup intent for paying user [%d], payment method [%s]: Fetch user info err: %s", cc.user.ID, params.SetupIntentID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, err.Error())
		return
	}

	api_helper.SendCreatedObject(ctx, sic, "/confirm")
}

// RetreiveCustomer retrieves a Sulang user's Stripe customer account.
func RetreiveCustomer(ctx *gin.Context) {
	var params struct {
		StripeID string `form:"stripeId" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("id"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to retrieve user [%d] Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	if userID != cc.user.ID {
		logger.Error("[POTENTIAL XRSF]: [API] Failed to retrieve user [%d] Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, api_helper.ErrAuthRequired)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrAuthRequired)
		return
	}

	u, err := sess.GetUser(cc.user.ID)
	if err != nil {
		logger.Error("[API] Failed to retrieve user [%d] Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		if err == mongodb.ErrorNotFound {
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	if u.StripeID != params.StripeID {
		logger.Error("[API] Failed to retrieve user [%d] Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, api_helper.ErrInvalidStripeID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidStripeID)
		return
	}

	stripe.Key = config.GetString("stripe.secret_key")

	c, err := customer.Get(u.StripeID, nil)
	if err != nil {
		logger.Error("[API] Failed to retrieve user [%d] Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, err.Error())
		return
	}

	api_helper.SendRequestedObject(ctx, c)
}

// UpdateCustomer handles update to payment methods on a Sulang user's
// Stripe customer account.
func UpdateCustomer(ctx *gin.Context) {
	var params struct {
		StripeID         string `form:"stripeId" binding:"required"`
		NewPaymentMethod string `form:"newPaymentMethod" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("id"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to update user [%d]'s Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	if userID != cc.user.ID {
		logger.Error("[POTENTIAL XRSF]: [API] Failed to update user [%d]'s Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrAuthRequired)
		return
	}

	u, err := sess.GetUser(cc.user.ID)
	if err != nil {
		logger.Error("[API] Failed to update user [%d]'s Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		if err == mongodb.ErrorNotFound {
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	if u.StripeID != params.StripeID {
		logger.Error("[API] Failed to update user [%d]'s Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, api_helper.ErrInvalidStripeID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidStripeID)
		return
	}

	stripe.Key = config.GetString("stripe.secret_key")

	_, err = customer.Get(params.StripeID, nil)
	if err != nil {
		logger.Error("[API] Failed to update user [%d]'s Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidStripeCustomer)
		return
	}

	_, err = paymentmethod.Get(params.NewPaymentMethod, nil)
	if err != nil {
		logger.Error("[API] Failed to update user [%d]'s Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidStripePaymentMethod)
		return
	}
	sParams := &stripe.CustomerParams{}
	sParams.AddMetadata("invoice_settings.default_payment_method", params.NewPaymentMethod)
	_, err = customer.Update(
		params.StripeID,
		sParams,
	)

	if err != nil {
		logger.Error("[API] Failed to update user [%d]'s Stripe customer account (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, err.Error())
		return
	}

	api_helper.SendNoContent(ctx)
}

// RetrieveUserSubscription handles retrieval of a Sulang user's
// Stripe subscription plan.
func RetrieveUserSubscription(ctx *gin.Context) {
	var params struct {
		StripeID string `form:"stripeId" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("id"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to retrieve user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	if userID != cc.user.ID {
		logger.Error("[POTENTIAL XRSF]: [API] Failed to retrieve user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, api_helper.ErrAuthRequired)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrAuthRequired)
		return
	}

	u, err := sess.GetUser(cc.user.ID)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to retrieve user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
		logger.Error("[API] Failed to retrieve user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	if u.StripeID != params.StripeID {
		logger.Error("[API] Failed to retrieve user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidStripeID)
		return
	}

	stripe.Key = config.GetString("stripe.secret_key")

	s, err := sub.Get(params.StripeID, nil)
	if err != nil {
		logger.Error("[API] Failed to retrieve user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendRequestedObject(ctx, s)
}

// CancelUserSubscription handles cancellation of a Sulang user's
// premium subscription.
func CancelUserSubscription(ctx *gin.Context) {
	var params struct {
		StripeID       string `form:"stripeId" binding:"required"`
		SubscriptionID string `form:"subscriptionId" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("id"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to cancel user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	if userID != cc.user.ID {
		logger.Error("[POTENTIAL XRSF]: [API] Failed to cancel user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrAuthRequired)
		return
	}

	u, err := sess.GetUser(cc.user.ID)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to cancel user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
		logger.Error("[API] Failed to cancel user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	if u.StripeID != params.StripeID {
		logger.Error("[API] Failed to cancel user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, api_helper.ErrInvalidStripeID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidStripeID)
		return
	}

	stripe.Key = config.GetString("stripe.secret_key")

	_, err = sub.Cancel(params.SubscriptionID, nil)
	if err != nil {
		logger.Error("[API] Failed to cancel user [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	update := mongodb.UpdateFields{}
	update.Set("Premium", false)
	update.Set("WordFlipGamesRemaining", 0)
	update.Set("StripeID", "")
	// set the user back to their originally selected learning language
	update.Set("Learning", []string{u.Learning[0]})

	_, err = sess.UpdateUser(cc.user.ID, update)
	if err != nil {
		logger.Error("[API] Failed to update user user after cancelling [%d]'s Stripe Subscription (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	api_helper.SendNoContent(ctx)
}

func paymentMethodHelper(stripeID string) []stripe.PaymentMethod {
	stripe.Key = config.GetString("stripe.secret_key")

	stripeParams := &stripe.PaymentMethodListParams{
		Customer: stripe.String(stripeID),
		Type:     stripe.String("card"),
	}

	i := paymentmethod.List(stripeParams)

	var pmSet []stripe.PaymentMethod

	for i.Next() {
		pm := i.PaymentMethod()
		pmSet = append(pmSet, *pm)
	}

	return pmSet
}

// RetrieveUserPaymentMethods handles retrieval of a Sulang user's
// Stripe payment methods.
func RetrieveUserPaymentMethods(ctx *gin.Context) {
	var params struct {
		StripeID string `form:"stripeId" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("id"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to retrieve user [%d]'s Payment Methods (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	if userID != cc.user.ID {
		logger.Error("[POTENTIAL XSRF]: [API] Failed to retrieve user [%d]'s Payment Methods (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrAuthRequired)
		return
	}

	u, err := sess.GetUser(cc.user.ID)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to retrieve user [%d]'s Payment Methods (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
		logger.Error("[API] Failed to retrieve user [%d]'s Payment Methods (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	if u.StripeID != params.StripeID {
		logger.Error("[API] Failed to retrieve user [%d]'s Payment Methods (passed Stripe ID: [%s]): %s", cc.user.ID, params.StripeID, api_helper.ErrInvalidStripeID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidStripeID)
		return
	}

	pms := paymentMethodHelper(params.StripeID)
	api_helper.SendRequestedObject(ctx, pms)
}

// CreateSessionForMobile creates a checkout session for mobile users
func CreateSessionForMobile(ctx *gin.Context) {
	stripe.Key = config.GetString("stripe.secret_key")
	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("id"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to create session for mobile user [%d]'s: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	if userID != cc.user.ID {
		logger.Error("POTENTIAL XRSF: [API] Failed to create session for mobile user [%d]'s: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrAuthRequired)
		return
	}

	u, err := sess.GetUser(cc.user.ID)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to retrieve user [%d] for session creation (Stripe ID: [%s]): %s", cc.user.ID, u.StripeID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
		logger.Error("[API] Failed to retrieve user [%d] for session creation (Stripe ID: [%s]): %s", cc.user.ID, u.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	quant := int64(1)

	params := &stripe.CheckoutSessionParams{
		PaymentMethodTypes: stripe.StringSlice([]string{
			"card",
		}),
		Mode: stripe.String(string(stripe.CheckoutSessionModeSubscription)),
		LineItems: []*stripe.CheckoutSessionLineItemParams{
			{
				// Replace `price_...` with the actual price ID for your subscription
				// you created in step 2 of this guide.
				Quantity: &quant,
				Price:    stripe.String("plan_H5Rm2Xjz2Wjsqv"),
				// Description: &des,
			},
		},
		CustomerEmail: &u.Email,
		SuccessURL:    stripe.String("http://localhost:3000/success"),
		CancelURL:     stripe.String("http://localhost:3000/cancel"),
	}

	s, err := session.New(params)
	if err != nil {
		logger.Error("Error creating a new session: %s", err.Error())
	}
	// update customer data to hold this session id
	uf := mongodb.UpdateFields{}
	uf.Set("StripeSessionId", s.ID)

	u, err = sess.UpdateUser(u.ID, uf)
	if err != nil {
		logger.Error("[API] Failed to update paying customer [%s] after creation: %s", u.Email, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendRequestedObject(ctx, s)
}

// RetrieveSessionForMobile retrieves the user's session for checkout
func RetrieveSessionForMobile(ctx *gin.Context) {
	var params struct {
		SessionID string `form:"sessionId" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	stripe.Key = config.GetString("stripe.secret_key")
	cc := GetClientContext(ctx)

	userID, err := strconv.ParseUint(ctx.Params.ByName("id"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to create session for mobile user [%d]'s: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	if userID != cc.user.ID {
		logger.Error("POTENTIAL XRSF: [API] Failed to create session for mobile user [%d]'s: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrAuthRequired)
		return
	}

	u, err := sess.GetUser(cc.user.ID)
	if err != nil {
		if err == mongodb.ErrorNotFound {
			logger.Error("[API] Failed to retrieve user [%d] for session creation (Stripe ID: [%s]): %s", cc.user.ID, u.StripeID, err.Error())
			api_helper.SendErrorResponse(ctx, 404, api_helper.ErrUserNotFound)
			return
		}
		logger.Error("[API] Failed to retrieve user [%d] for session creation (Stripe ID: [%s]): %s", cc.user.ID, u.StripeID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	s, _ := session.Get(
		params.SessionID,
		nil,
	)

	api_helper.SendRequestedObject(ctx, s)
}
