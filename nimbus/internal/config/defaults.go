package config

type conf map[string]interface{}

// ProdModeEnabled is used for globally controlling config type
var ProdModeEnabled = true

var prodConfig = conf{
	"api": conf{
		"host":                   "0.0.0.0",
		"port":                   8080,
		"secure_cookies":         true,
		"cors_origins":           []string{"https://sulang.io"},
		"allow_credentials":      true,
		"expose_headers":         []string{"X-Xsrf-Guard"},
		"prod_mode":              true,
		"supportedLanguageCodes": []string{"en", "ja", "es", "ko", "zh_s", "zh_t"},
		"google_redirect_uri":    "https://sulang.io/oauth2callback",
		"google_client_id":       "1085858263273-c55pg5skia9qv477daprko8h41oonl3d.apps.googleusercontent.com",
		"google_client_secret":   "3dd2hnJtzb97RNqV_K3lmDIA",
		"aws_region":             "us-west-2",
		"s3_bucket":              "sulang-profile-images",
		"aws_profile":            "mattthewong",
		"aws_creds":              "iam",
		"log_level":              4,
		"use_syslog":             false,
	},
	"sulangdb": conf{
		"uri":     "mongodb+srv://sulang-prod:tbeGd4q8CuDIDeky@sulang.tnezn.mongodb.net/sulang?retryWrites=true&w=majority",
		"db_name": "sulangdb",
	},
	"stripe": conf{
		"api_key":          "pk_live_51HUF1CK1Px5vjUzBzaxEPoTShLfygzHRnHuw3meWcIB7XeXNKOmEg3sXbgah7rJXjvUSsWFyHpjBbLb0d38e9Yv100dYACNvJV",
		"secret_key":       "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",
		"premium_plan_key": "price_1HUFLZK1Px5vjUzBo0out7Wa",
	},
	"ses": conf{
		"hostname":         "https://sulang.io",
		"fromEmailAddress": "info@sulang.io",
	},
	"slack": conf{
		"webhook_url": "https://hooks.slack.com/services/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",
		"channel":     "#users",
	},
}

var devConfig = conf{
	"api": conf{
		"host":                   "127.0.0.1",
		"port":                   8080,
		"base_url":               "https://api.sulang.io",
		"secure_cookies":         false, // true to restrict cookies to HTTPS requests
		"cors_origins":           []string{"http://localhost:3000"},
		"allow_credentials":      true,
		"expose_headers":         []string{"X-Xsrf-Guard"},
		"prod_mode":              false,
		"supportedLanguageCodes": []string{"en", "ja", "es", "ko", "zh_s", "zh_t"},
		"google_redirect_uri":    "http://localhost:3000/oauth2callback",
		"google_client_id":       "1085858263273-c55pg5skia9qv477daprko8h41oonl3d.apps.googleusercontent.com",
		"google_client_secret":   "3dd2hnJtzb97RNqV_K3lmDIA",
		"aws_region":             "us-west-2",
		"s3_bucket":              "sulang-profile-images",
		"aws_profile":            "mattthewong",
		"aws_creds":              "iam",
		"log_level":              4,
		"use_syslog":             false,
	},
	"sulangdb": conf{
		"uri":     "mongodb://127.0.0.1:27017",
		"db_name": "sulangdb-dev",
	},
	"stripe": conf{
		"api_key":          "pk_test_51HUF1CK1Px5vjUzBgshtAzS76g69NwSkm6XItGbyss8WA0ddImgEIaY0OAGzqzlQx7sDM5IqxUM778a0jhdPq8Nm00xl12847h",
		"secret_key":       "sk_test_51HUF1CK1Px5vjUzB8jayfkoXKllzkBrIng6GoIemiLEMDOST5yV50B6UyfiOmqBDx55bKeRDLvAOPBHIVRYBgBuK004WUNbwJa",
		"premium_plan_key": "price_1HUFLOK1Px5vjUzB5BHdWxaM",
	},
	"ses": conf{
		"hostname":         "https://sulang.io",
		"fromEmailAddress": "info@sulang.io",
	},
	"slack": conf{
		"webhook_url": "https://hooks.slack.com/services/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",
		"channel":     "#users",
	},
}

// REACT_APP_GA_TRACKING_ID = "UA-179717221-1";
// REACT_APP_FACEBOOK_APP_ID = "2483426378423934";
