package utils

import (
	"encoding/csv"
	"fmt"
	"os"
	"sort"

	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
)

const (
	defaultOutputEmailCSVFileName  = "user_emails.csv"
	defaultMasterListCSVName       = "masterlist.csv"
	defaultChineseEnOutputCSVName  = "chinese_en_words.csv"
	defaultJapaneseEnOutputCSVName = "japanese_en_words.csv"
	defaultKoreanEnOutputCSVName   = "korean_en_words.csv"
)

// DATABASE-DEPENDENT CSV METHODS

// RetrieveUserEmailsAndWriteCSV writes a CSV for all user emails
func RetrieveUserEmailsAndWriteCSV(sess *mongodb.Session, outputFn string) error {
	users, err := sess.FindUsers()
	if err != nil {
		logger.Error("Failed to find users: %s", err.Error())
		return err
	}

	var file *os.File
	if outputFn == "" {
		file, err = os.Create(defaultOutputEmailCSVFileName)
		if err != nil {
			logger.Fatal("failed to create CSV file: %s", err.Error())
		}
	} else {
		file, err = os.Create(outputFn)
		if err != nil {
			logger.Fatal("failed to create CSV file: %s", err.Error())
		}
	}

	defer file.Close()

	writer := csv.NewWriter(file)
	defer writer.Flush()

	for _, user := range users {
		err := writer.Write([]string{user.Name, user.Email})
		if err != nil {
			logger.Fatal("Cannot write to file %s", err.Error())
			return err
		}
	}
	logger.Info("Successfully wrote CSV to local directory.")
	return nil
}

func generateColumnsForCSV(targetLang string) []string {
	switch targetLang {
	case ChineseKey:
		return generateEnZHCSVColumns()
	case JapaneseKey:
		return generateRomajiLangColumns(JapaneseKey)
	case KoreanKey:
		return generateRomajiLangColumns(KoreanKey)
	default:
		logger.Error("Unrecognized target language: %s", targetLang)
		return []string{}
	}
}

func generateRomajiRowForCSV(targetLang string, word mongodb.Word) []string {
	var row []string
	switch targetLang {
	case ChineseKey:
		row = append(row, wQuotes(word.ZHT.Word), wQuotes(word.ZHT.Definition), wQuotes(word.ZHT.Romanji), wQuotes(word.ZHS.Word), wQuotes(word.ZHS.Definition), wQuotes(word.ZHT.Romanji))
	case JapaneseKey:
		row = append(row, wQuotes(word.JA.Word), wQuotes(word.JA.Definition), wQuotes(word.JA.Romanji))
	case KoreanKey:
		row = append(row, wQuotes(word.KO.Word), wQuotes(word.KO.Definition), wQuotes(word.KO.Romanji))
	}

	row = append(row, wQuotes(word.EN.Word), wQuotes(word.EN.Definition), fmt.Sprintf("%d", word.ID))
	return row
}

// WriteCSVForTargetLanguage retrieves all words and writes an CSV based on target lang
func WriteCSVForTargetLanguage(sess *mongodb.Session, outputFn, targetLang string) error {
	words, err := sess.FindWordsWithFilters("", "", "")
	if err != nil {
		logger.Error("Failed to find words: %s", err.Error())
		return err
	}

	sort.Sort(ByEnglishWord(words))

	var file *os.File
	if outputFn == "" {
		var defaultFn string
		switch targetLang {
		case ChineseKey:
			defaultFn = defaultChineseEnOutputCSVName
		case JapaneseKey:
			defaultFn = defaultJapaneseEnOutputCSVName
		case KoreanKey:
			defaultFn = defaultKoreanEnOutputCSVName
		}

		file, err = os.Create(defaultFn)
		if err != nil {
			logger.Fatal("failed to create CSV file: %s", err.Error())
		}

	} else {
		file, err = os.Create(outputFn)
		if err != nil {
			logger.Fatal("failed to create CSV file: %s", err.Error())
		}
	}

	defer file.Close()

	writer := csv.NewWriter(file)
	defer writer.Flush()

	writer.Write(generateColumnsForCSV(targetLang))
	for _, word := range words {
		err := writer.Write(generateRomajiRowForCSV(targetLang, word))

		if err != nil {
			logger.Fatal("Cannot write to file %s", err.Error())
			return err
		}
	}
	logger.Info("Successfully wrote CSV to local directory.")

	return nil
}

// GenerateMasterListCSVFromDatabase retrieves all words, and writes a master CSV file.
func GenerateMasterListCSVFromDatabase(sess *mongodb.Session, outputFn string) error {
	words, err := sess.FindWordsWithFilters("", "", "")
	if err != nil {
		logger.Error("Failed to find words: %s", err.Error())
		return err
	}

	var file *os.File
	if outputFn == "" {
		file, err = os.Create(defaultMasterListCSVName)
		if err != nil {
			logger.Fatal("failed to create CSV file: %s", err.Error())
		}
	} else {
		file, err = os.Create(outputFn)
		if err != nil {
			logger.Fatal("failed to create CSV file: %s", err.Error())
		}
	}

	defer file.Close()

	writer := csv.NewWriter(file)
	defer writer.Flush()

	writer.Write(generateAllColumns())

	for _, word := range words {
		err := writer.Write([]string{ // ugh
			word.EN.Word,
			word.EN.Alt,
			word.EN.Definition,
			word.JA.Word,
			word.JA.Alt,
			word.JA.Definition,
			word.JA.Romanji,
			word.KO.Word,
			word.KO.Alt,
			word.KO.Definition,
			word.KO.Romanji,
			word.ES.Word,
			word.ES.Alt,
			word.ES.Definition,
			word.ZHT.Word,
			word.ZHT.Alt,
			word.ZHT.Definition,
			word.ZHT.Romanji,
			word.ZHS.Word,
			word.ZHS.Alt,
			word.ZHS.Definition,
			word.ZHS.Romanji,
			word.Origin,
			word.Classification,
			word.Category,
			word.Image,
			fmt.Sprintf("%d", word.Favorites),
			fmt.Sprintf("%t", word.Premium),
		})

		if err != nil {
			logger.Fatal("Cannot write to file %s", err.Error())
			return err
		}
	}

	logger.Info("Successfully wrote CSV to local directory.")
	return nil
}
