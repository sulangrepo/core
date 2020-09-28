package api_helper

const (
	// 400 errors
	ErrMissingParam   = "MISSING_PARAMETERS"
	ErrInvalidRequest = "INVALID_REQUEST"

	// 401 errors
	ErrAuthRequired = "AUTHORIZATION_REQUIRED"

	// 403 errors
	ErrUnknownEmail                = "UNKNOWN_EMAIL"
	ErrUnknownPhoneNumber          = "UNKNOWN_PHONE_NUMBER"
	ErrIncorrectPassword           = "INCORRECT_PASSWORD"
	ErrInvalidToken                = "INVALID_TOKEN"
	ErrInvalidName                 = "INVALID_NAME"
	ErrInvalidEmail                = "INVALID_EMAIL"
	ErrInvalidUserID               = "INVALID_USER_ID"
	ErrInvalidWordID               = "INVALID_WORD_ID"
	ErrInvalidWord                 = "INVALID_WORD"
	ErrInvalidDefinition           = "INVALID_DEFINITION"
	ErrInvalidStripeID             = "INVALID_STRIPE_ID"
	ErrInvalidStripeCustomer       = "INVALID_STRIPE_CUSTOMER"
	ErrInvalidFBAccessToken        = "INVALID_FACEBOOK_ACCESS_TOKEN"
	ErrInvalidStripePaymentMethod  = "INVALID_PAYMENT_METHOD"
	ErrUnsupportedLanguage         = "UNSUPPORTED_LANGUAGE"
	ErrLearningAndNativeLangsSame  = "SAME_LANGAUGES_ENTERED"
	ErrInvalidImage                = "INVALID_IMAGE"
	ErrInsufficientAuth            = "INSUFFICIENT_AUTH"
	ErrNonPremiumUser              = "NON_PREMIUM_USER"
	ErrLimitPlaylistCount          = "LIMIT_PLAYLIST_COUNT"
	ErrLimitWordPlaylistCount      = "LIMIT_WORD_PLAYLIST_COUNT"
	ErrAlreadyPremium              = "ALREADY_PREMIUM"
	ErrPremiumOnly                 = "PREMIUM_ONLY"
	ErrPasswordTooShort            = "PASSWORD_TOO_SHORT"
	ErrPasswordHasSpaces           = "PASSWORD_HAS_SPACES"
	ErrPasswordTooWeak             = "PASSWORD_TOO_WEAK"
	ErrPlaylistNameTooShort        = "PLAYLIST_NAME_TOO_SHORT"
	ErrDuplicateFeedback           = "DUPLICATE_FEEDBACK"
	ErrInvalidUser                 = "INVALID_USER"
	ErrUnauthenticatedClient       = "UNAUTHENTICATED_CLIENT"
	ErrPermissionDenied            = "PERMISSION_DENIED"
	ErrInvalidNativeLanguageUpdate = "INVALID_NATIVE_LANGUAGE_UPDATE"
	ErrLimitedAudioPlays           = "LIMIT_DAILY_AUDIO_PLAYS"
	ErrInvalidContentType          = "INVALID_CONTENT_TYPE"
	ErrInvalidUsername             = "INVALID_USERNAME"
	ErrGoogleAuthenticatedUser     = "GOOGLE_AUTHENTICATED_USER"
	ErrFacebookAuthenticatedUser   = "FACEBOOK_AUTHENTICATED_USER"

	// 404 errors
	ErrUserNotFound          = "USER_NOT_FOUND"
	ErrWordNotFound          = "WORD_NOT_FOUND"
	ErrWordActionNotFound    = "WORD_ACTION_NOT_FOUND"
	ErrPlaylistNotFound      = "PLAYLIST_NOT_FOUND"
	ErrPaymentMethodNotFound = "PAYMENT_METHOD_NOT_FOUND"
	// 405 errors
	ErrMethodNotAllowd = "METHOD_NOT_ALLOWED"
	ErrUnknownResource = "UNKNOWN_RESOURCE"
	// 409 errors
	ErrUsernameAlreadyTaken = "USERNAME_TAKEN"
	ErrEmailAlreadyTaken    = "EMAIL_IN_USE"
	// 503 errors
	ErrGeneric        = "SERVER_ERROR"
	ErrOAuth          = "OAUTH_ERROR"
	ErrDatabase       = "DATABASE_ERROR"
	ErrSMSFailed      = "SMS_FAILED"
	ErrS3UploadFailed = "S3_FAILED"
)
