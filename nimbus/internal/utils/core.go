package utils

import (
	"encoding/json"
	"io/ioutil"

	"github.com/sulangrepo/core/nimbus/internal/logger"
)

const (
	DefEnglishCSVColName     = "en"
	DefJapaneseCSVColName    = "ja"
	DefKoreanCSVColName      = "ko"
	DefSpanishCSVColName     = "es"
	DefTradChineseCSVColName = "zh_t"
	DefSimpchineseCSVColName = "zh_t"
	wordColName              = "word"
	altColName               = "alt"
	definitionColName        = "definition"
	romajiColName            = "rom"
	originColName            = "origin"
	classificationColName    = "classification"
	categoryColName          = "category"
	premiumColName           = "premium"
	favoritesColName         = "favorites"
	imageColName             = "image"
)

var (
	allLangs = []string{"EN", "JA", "KO", "ES", "ZH_T", "ZH_S"}
)

func toJSON(any interface{}, outputFn string) error {
	output, err := json.Marshal(any)
	if err != nil {
		logger.Error("Failed to marshal word set to JSON: %s", err.Error())
		return err
	}
	err = ioutil.WriteFile(outputFn, output, 0644)
	if err != nil {
		return err
	}
	return nil
}

func generateAllColumns() []string {
	var cols []string

	for _, lang := range allLangs {
		columns := []string{}

		wordCol := lang + "_" + wordColName
		altCol := lang + "_" + altColName
		defCol := lang + "_" + definitionColName
		columns = append(columns, wordCol, altCol, defCol)

		if lang != DefEnglishCSVColName && lang != DefSpanishCSVColName {
			romajiCol := lang + "_" + romajiColName
			columns = append(columns, romajiCol)
		}
		cols = append(cols, columns...)
	}

	// non-language specific columns
	cols = append(cols, originColName, classificationColName, categoryColName, imageColName, favoritesColName, premiumColName)

	return cols
}

func generateEnZHCSVColumns() []string {
	langs := []string{DefTradChineseCSVColName, DefSimpchineseCSVColName, DefEnglishCSVColName}
	var cols []string

	for _, lang := range langs {
		wordCol := lang + "_" + wordColName
		defCol := lang + "_" + definitionColName
		romajiCol := lang + "_" + romajiColName
		cols = append(cols, wordCol, defCol, romajiCol)
	}

	return cols
}
