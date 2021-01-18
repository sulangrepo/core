package utils

import (
	"encoding/csv"
	"encoding/json"
	"io/ioutil"
	"os"
	"strconv"

	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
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
	idColName                = "id"
)

var (
	allLangs = []string{"EN", "JA", "KO", "ES", "ZH_T", "ZH_S"}
)

func structToJSON(any interface{}, outputFn string) error {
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

// csvToStringArray is a generic function that converts a CSV to an [][]string{}
func csvToStringArray(fn string) ([][]string, error) {
	csvFile, err := os.Open(fn)
	if err != nil {
		return [][]string{}, err
	}

	defer csvFile.Close()

	r := csv.NewReader(csvFile)

	records, err := r.ReadAll()
	if err != nil {
		return [][]string{}, err
	}

	return records[1:], nil // cut off top row (headers)
}

func stringArrayToChineseWord(stringArray [][]string) ([]mongodb.Word, error) {
	wordSet := []mongodb.Word{}

	for _, row := range stringArray {
		word := mongodb.Word{}
		word.ZHT = mongodb.RomanjiLang{
			Word:       row[0],
			Definition: row[1],
			Romanji:    row[2],
		}
		word.ZHS = mongodb.RomanjiLang{
			Word:       row[3],
			Definition: row[4],
			Romanji:    row[5],
		}
		word.EN = mongodb.DefaultSet{
			Word:       row[6],
			Definition: row[7],
		}
		id, err := strconv.Atoi(row[8])
		if err != nil {
			return nil, err
		}

		word.ID = uint64(id)

		wordSet = append(wordSet, word)
	}
	return wordSet, nil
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

	cols = append(cols, idColName)

	return cols
}
