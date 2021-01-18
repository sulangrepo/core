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
	defaultOutputEmailCSVFileName = "user_emails.csv"
	defaultMasterListCSVName      = "masterlist.csv"
	defaultChineseEnOutputCSVName = "chinese_en_words.csv"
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
		err := writer.Write([]string{user.Email})
		if err != nil {
			logger.Fatal("Cannot write to file %s", err.Error())
			return err
		}
	}
	logger.Info("Successfully wrote CSV to local directory.")
	return nil
}

// RetrieveChineseEnglishContentAndWriteCSV retrieves all words, and writes a CSV for Chinese/English.
func RetrieveChineseEnglishContentAndWriteCSV(sess *mongodb.Session, outputFn string) error {
	words, err := sess.FindWordsWithFilters("", "", "")
	if err != nil {
		logger.Error("Failed to find words: %s", err.Error())
		return err
	}

	sort.Sort(ByEnglishWord(words))

	var file *os.File
	if outputFn == "" {
		file, err = os.Create(defaultChineseEnOutputCSVName)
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

	writer.Write(generateEnZHCSVColumns())

	for _, word := range words {
		err := writer.Write([]string{
			word.ZHT.Word,
			word.ZHT.Definition,
			word.ZHT.Romanji,
			word.ZHS.Word,
			word.ZHS.Definition,
			word.ZHT.Romanji,
			word.EN.Word,
			word.EN.Definition,
			fmt.Sprintf("%d", word.ID),
		})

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
