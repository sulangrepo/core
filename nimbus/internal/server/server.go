package server

import (
	"net/http"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	sapi "github.com/sulangrepo/core/nimbus/internal/api"
	"github.com/sulangrepo/core/nimbus/internal/config"
)

var version = "v1.0.5-rc-2"

// NewAPIServer exported
func NewAPIServer() *gin.Engine {
	r := gin.New()
	r.Use(cors.New(cors.Config{
		MaxAge:           time.Hour,
		AllowCredentials: config.GetBool("api.allow_credentials"),
		AllowOrigins:     config.GetStringSlice("api.cors_origins"),
		AllowHeaders:     []string{"X-Xsrf-Guard", "Content-Type", "Access-Control-Allow-Headers", "Authorization"},
		ExposeHeaders:    []string{"X-Xsrf-Guard"},
		AllowMethods:     []string{"GET", "POST", "PATCH", "DELETE"},
	}))
	// use custom middleware
	r.Use(sapi.AuthMiddleWare)
	// use gin
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Cache-Control", "private")
	})
	r.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"server": "sulang-backend", "version": version})
	})

	r.OPTIONS("/*path") // Need this for CORS handling.
	api := r.Group("/api")
	// auth endpoints
	api.POST("/login", sapi.HandleLoginWithPassword)
	api.POST("/login/facebook", sapi.HandleLoginWithFacebook)
	api.GET("/login/google", sapi.HandleGoogleCode)
	api.POST("/login/google", sapi.HandleLoginWithGoogle)
	api.POST("/passwordChange", sapi.AuthByPasswordChange)
	api.POST("/logout", sapi.HandleLogout)
	api.POST("/emailUnsubscribe", sapi.HandleEmailUnsubscriber)
	// user endpoints
	users := api.Group("/users")
	users.POST("", sapi.CreateUser)
	users.GET("/:userId", sapi.FindUser)
	users.GET("/:userId/playlists", sapi.FindUserPlaylists)
	users.GET("/:userId/image", sapi.RetrieveUserImageFromS3)
	users.PATCH("/:userId", sapi.UpdateUser)
	users.POST("/:userId/image", sapi.UploadImageToS3)
	users.POST("/:userId", sapi.CheckUsernameAdjustmentAttempt)
	api.GET("/user/:userEmail", sapi.FindUserByEmail)
	// word endpoints
	words := api.Group("/words")
	words.GET("/:wordId", sapi.FindWord)
	words.GET("", sapi.FindWordsByFilter)
	words.POST("", sapi.CreateUserWord)

	search := api.Group("/search")
	search.GET("", sapi.FindWordsByKeywordSearch)
	// user word actions
	wordActions := api.Group("/wordActions")
	wordActions.POST("/users/:userId/words", sapi.CreateWordAction)
	wordActions.GET("/users/:userId/words/:wordId", sapi.FindWordAction)
	wordActions.GET("/users/:userId", sapi.FindWordActions)
	wordActions.PATCH("/:wordId/users/:userId", sapi.UpdateWordAction)
	// word playlists
	playlists := api.Group("/playlists")
	playlists.POST("", sapi.CreatePlaylist)
	playlists.GET("/:id", sapi.FindPlaylist)
	playlists.GET("", sapi.FindAllPlaylists) // PREMIUM FEATURE
	playlists.PATCH("/:id", sapi.UpdatePlaylist)
	playlists.DELETE("/:id", sapi.DeletePlaylist)
	// feedback
	feedback := api.Group("/feedback")
	feedback.POST("/targeted", sapi.CreateTargetedWordFeedback)
	feedback.POST("/new", sapi.CreateNewWordFeedback)
	// stripe endpoints
	stripe := api.Group("/stripe")
	// stripe customer endpoints
	customers := stripe.Group("/customers")
	customers.POST("/create", sapi.CreatePayingCustomer)
	customers.GET("/:id", sapi.RetreiveCustomer)
	customers.PATCH("/:id", sapi.UpdateCustomer)
	// stripe subscription endpoints
	subscriptions := stripe.Group("/subscriptions")
	subscriptions.POST("", sapi.CreateSubscription)
	subscriptions.POST("/:id/session", sapi.CreateSessionForMobile)
	subscriptions.GET("/:id/session", sapi.RetrieveSessionForMobile)
	subscriptions.GET("/:id", sapi.RetrieveUserSubscription)
	subscriptions.GET("/:id/payment-methods", sapi.RetrieveUserPaymentMethods)
	subscriptions.PATCH("/:id/cancel", sapi.CancelUserSubscription)
	// stripe payment intents
	setupIntents := stripe.Group("/setupIntents")
	setupIntents.POST("", sapi.CreateAndSetupIntent)
	setupIntents.POST("/confirm", sapi.ConfirmSetupIntent)
	return r
}
