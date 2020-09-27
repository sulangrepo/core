package config

import (
	"time"

	"github.com/spf13/viper"
)

func loadConfig(node conf, prefix string) {
	for key, value := range node {
		var name string
		if prefix == "" {
			name = key
		} else {
			name = prefix + "." + key
		}

		switch v := value.(type) {
		case conf:
			loadConfig(v, name)
		default:
			viper.SetDefault(name, v)
		}
	}
}

func init() {
	Init()
}

// Init exported
func Init() {
	if ProdModeEnabled {
		loadConfig(prodConfig, "")
	} else {
		loadConfig(devConfig, "")
	}

	viper.SetConfigName("sulang")
	viper.AddConfigPath("/usr/local/etc")
	viper.AddConfigPath("/etc")
	if err := viper.ReadInConfig(); err != nil {
		if _, ok := err.(viper.ConfigFileNotFoundError); !ok {
			panic("Invalid config:\n" + err.Error())
		}
	}
}

// Set exported
func Set(key string, value interface{}) {
	viper.Set(key, value)
}

// IsSet exported
func IsSet(key string) bool {
	return viper.IsSet(key)
}

// Get exported
func Get(key string) interface{} {
	return viper.Get(key)
}

// GetString exported
func GetString(key string) string {
	return viper.GetString(key)
}

// GetBool exported
func GetBool(key string) bool {
	return viper.GetBool(key)
}

// GetInt exported
func GetInt(key string) int {
	return viper.GetInt(key)
}

// GetFloat64 exported
func GetFloat64(key string) float64 {
	return viper.GetFloat64(key)
}

func GetTime(key string) time.Time {
	return viper.GetTime(key)
}

func GetStringSlice(key string) []string {
	return viper.GetStringSlice(key)
}

func GetStringMap(key string) map[string]interface{} {
	return viper.GetStringMap(key)
}

func GetStringMapString(key string) map[string]string {
	return viper.GetStringMapString(key)
}

func UnmarshalKey(key string, rawVal interface{}) error {
	return viper.UnmarshalKey(key, rawVal)
}
