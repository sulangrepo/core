package config

type conf map[string]interface{}

// ProdModeEnabled is used for globally controlling config type
var ProdModeEnabled = false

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
		"uri":     "mongodb+srv://mattthewong:123Rty678@sulang.tnezn.mongodb.net/sulang?retryWrites=true&w=majority",
		"db_name": "sulangdb",
	},
	"stripe": conf{
		"api_key":          "pk_live_pFf5CjRhFjAQ0u323bqYpRRw00F1BjMGzU",
		"secret_key":       "sk_live_M1XNt7jCX7Rvi8MfKuKaxuRa00tLrsmGVo",
		"premium_plan_key": "plan_H5R4bSyagtX2Om",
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
		"api_key":          "pk_test_e5IjrBGv5sZ1nvammsoxO2zg008U8BXUz0",
		"secret_key":       "sk_test_Aza55rCQcU4PrHdojaCXZ7WB001GDAeqTM",
		"premium_plan_key": "plan_H5Rm2Xjz2Wjsqv",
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
