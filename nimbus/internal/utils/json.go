package utils

import (
	"encoding/json"
	"io/ioutil"

	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
)

//
// JSON -> Struct Methods
//

const (
	defaultMasterListName = "masterlist.json"
)

// readJSONFileIntoUserDataset reads a JSON file and converts it to []User{}
func readJSONFileIntoUserDataset(inputJSONFile string) ([]mongodb.User, error) {
	jsonFile, err := ioutil.ReadFile(inputJSONFile)
	if err != nil {
		logger.Error("Failed to read JSON file: %s", err.Error())
		return []mongodb.User{}, err
	}

	var userSet []mongodb.User
	err = json.Unmarshal(jsonFile, &userSet)
	if err != nil {
		logger.Error("Failed to unmarshall original JSON file: %s", err.Error())
		return []mongodb.User{}, err
	}

	return userSet, nil
}

func readJSONFilesIntoWordStructs(originalJSON, inputJSON string) ([]mongodb.Word, []mongodb.Word, error) {
	originalFile, err := ioutil.ReadFile(originalJSON)
	if err != nil {
		logger.Error("Failed to read JSON file: %s", err.Error())
		return []mongodb.Word{}, []mongodb.Word{}, err
	}

	var originalSet []mongodb.Word
	err = json.Unmarshal(originalFile, &originalSet)
	if err != nil {
		logger.Error("Failed to unmarshall original JSON file: %s", err.Error())
		return []mongodb.Word{}, []mongodb.Word{}, err
	}

	inputFile, err := ioutil.ReadFile(inputJSON)
	if err != nil {
		logger.Error("Failed to read JSON file: %s", err.Error())
		return []mongodb.Word{}, []mongodb.Word{}, err
	}

	var inputSet []mongodb.Word
	err = json.Unmarshal(inputFile, &inputSet)
	if err != nil {
		logger.Error("Failed to unmarshall new JSON file: %s", err.Error())
		return []mongodb.Word{}, []mongodb.Word{}, err
	}
	return originalSet, inputSet, nil
}

//
// Struct -> JSON Methods
//

// ProduceMasterJSONFileFromStructs generates the proper JSON for app usage from the database.
func ProduceMasterJSONFileFromStructs(sess *mongodb.Session, outputFn string) error {
	words, err := sess.FindWordsWithFilters("", "", "")
	if err != nil {
		logger.Error("Failed to find words: %s", err.Error())
		return err
	}

	if outputFn == "" {
		if err := toJSON(words, defaultMasterListName); err != nil {
			return err
		}
	} else {
		if err := toJSON(words, outputFn); err != nil {
			return err
		}
	}

	return nil
}
