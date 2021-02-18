package utils

import (
	"errors"
	"fmt"
	"time"

	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
)

const (
	defaultOutputJSONFileName = "output.json"
	JapaneseKey               = "ja"
	KoreanKey                 = "ko"
	ChineseKey                = "zh"
	TraditionalChineseKey     = "zh_t"
	SimplifiedChineseKey      = "zh_s"
	SpanishKey                = "es"
	EnglishKey                = "en"
)

// UPDATE METHODS
// UpdateJSONRomaji updates a key for a language based on current data.json and input json file.
func UpdateJSONRomaji(sess *mongodb.Session, originalJSONFile, inputJSONFile, language string) error {

	if originalJSONFile == "" {
		return errors.New("Invalid original JSON file name. Not found")
	}

	if inputJSONFile == "" {
		return errors.New("Invalid input JSON file name. Not found")
	}

	originalSet, inputSet, err := readJSONFilesIntoWordStructs(originalJSONFile, inputJSONFile)
	if err != nil {
		return err
	}
	var newSet []mongodb.Word
	for index1, ow := range originalSet {
		uw := ow
		for index2, iw := range inputSet {
			switch language {
			case TraditionalChineseKey:
				if uw.ZHT.Word == iw.ZHT.Word && iw.ZHT.Word != "" {
					uw.ZHT.Romanji = iw.ZHT.Romanji
					originalSet[index1] = uw
					logger.Debug("[ZHT] Successfully replaced [%s] with [%s].", ow.ZHT.Romanji, uw.ZHT.Romanji)
					logger.Debug("[ZHT] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			case SimplifiedChineseKey:
				if uw.ZHS.Word == iw.ZHS.Word && iw.ZHS.Word != "" {
					uw.ZHS.Romanji = iw.ZHS.Romanji
					originalSet[index1] = uw
					logger.Debug("[ZHS] Successfully replaced [%s] with [%s].", ow.ZHS.Romanji, uw.ZHS.Romanji)
					logger.Debug("[ZHS] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			case KoreanKey:
				if uw.KO.Word == iw.KO.Word && iw.KO.Word != "" {
					uw.KO.Romanji = iw.KO.Romanji
					originalSet[index1] = uw
					logger.Debug("[KO] Successfully replaced [%s] with [%s].", ow.KO.Romanji, uw.KO.Romanji)
					logger.Debug("[KO] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			case JapaneseKey:
				if uw.JA.Word == iw.JA.Word && iw.JA.Word != "" {
					uw.JA.Romanji = iw.JA.Romanji
					originalSet[index1] = uw
					logger.Debug("[JA] Successfully replaced [%s] with [%s].", ow.JA.Romanji, uw.JA.Romanji)
					logger.Debug("[JA] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			}
		}
		newSet = append(newSet, uw)
	}

	logger.Debug("Size of original dataset: %d words.", len(originalSet))
	logger.Debug("Size of original dataset: %d words.", len(newSet))

	if err = structToJSON(newSet, defaultOutputJSONFileName); err != nil {
		return err
	}

	return nil
}

// RestoreWordFavoriteCounts restores the favorite count of a file based on existing mongodb data.
func RestoreWordFavoriteCounts(sess *mongodb.Session, originalJSONFile, inputJSONFile string) error {

	originalSet, inputSet, err := readJSONFilesIntoWordStructs(originalJSONFile, inputJSONFile)
	if err != nil {
		return err
	}

	var newSet []mongodb.Word
	for _, ow := range originalSet {
		uw := ow
		for _, iw := range inputSet {
			if ow.EN.Word == iw.EN.Word && uw.Favorites != iw.Favorites {
				// Update Favorites
				logger.Debug("Updating favorite count of word [%s] from [%d] to [%d].", ow.EN.Word, ow.Favorites, iw.Favorites)
				uw.Favorites = iw.Favorites
			}

		}
		newSet = append(newSet, uw)
	}

	if err = structToJSON(newSet, defaultOutputJSONFileName); err != nil {
		return err
	}

	return nil
}

// STATISTICS

func runBehaviorValidationOnUserDataSet(inputJSONfile string) error {

	users, err := readJSONFileIntoUserDataset(inputJSONfile)
	if err != nil {
		return err
	}

	for _, user := range users {
		// check premium behavior
		if user.Premium {

		} else {

		}

	}

	return nil
}

func UpdateChineseWordContent(sess *mongodb.Session, csvFile, masterListJSON string) error {
	records, err := csvToStringArray(csvFile)
	if err != nil {
		return err
	}

	updatingSet, err := stringArrayToChineseWord(records)
	if err != nil {
		return err
	}

	masterListStructure, err := readJSONFileIntoWordStruct(masterListJSON)
	if err != nil {
		return err
	}

	if len(updatingSet) != len(masterListStructure) {
		return fmt.Errorf("updatingSet not the same size as masterSet: %d vs. %d", len(updatingSet), len(masterListStructure))
	}

	var updated []mongodb.Word
	updated = masterListStructure
	for i, word := range masterListStructure {
		// assumes we have access to the English + IDs
		if word.ID != updatingSet[i].ID && word.EN.Word != updatingSet[i].EN.Word {
			logger.Debug("Words are not the same (%s vs. %s) skipping...", word.EN.Word, updatingSet[i].EN.Word)
			continue
		}
		word.ZHT.Word = updatingSet[i].ZHT.Word
		word.ZHT.Definition = updatingSet[i].ZHT.Definition
		word.ZHT.Romanji = updatingSet[i].ZHT.Romanji
		word.ZHS.Word = updatingSet[i].ZHS.Word
		word.ZHS.Definition = updatingSet[i].ZHS.Definition
		word.ZHS.Romanji = updatingSet[i].ZHS.Romanji
		updated[i] = word

	}

	now := time.Now().Format(time.RFC3339)
	if err := structToJSON(updated, fmt.Sprintf("masterlist_%s.json", now)); err != nil {
		return err
	}

	return nil
}

func UpdateTargetLanguageWordContent(sess *mongodb.Session, csvFile, masterListJSON, targetLang string) error {
	records, err := csvToStringArray(csvFile)
	if err != nil {
		return err
	}

	var updatingSet []mongodb.Word
	switch targetLang {
	case ChineseKey:
		updatingSet, err = stringArrayToChineseWord(records)
		if err != nil {
			return err
		}
	case JapaneseKey:
		updatingSet, err = stringArrayToRomajiLanguageSet(records, JapaneseKey)
		if err != nil {
			return err
		}
	}

	masterListStructure, err := readJSONFileIntoWordStruct(masterListJSON)
	if err != nil {
		return err
	}

	if len(updatingSet) != len(masterListStructure) {
		return fmt.Errorf("updatingSet not the same size as masterSet: %d vs. %d", len(updatingSet), len(masterListStructure))
	}

	var updated []mongodb.Word
	updated = masterListStructure
	for i, word := range masterListStructure {
		// assumes we have access to the English + IDs
		if word.ID != updatingSet[i].ID && word.EN.Word != updatingSet[i].EN.Word {
			logger.Debug("Words are not the same (%s vs. %s) skipping...", word.EN.Word, updatingSet[i].EN.Word)
			continue
		}
		switch targetLang {
		case ChineseKey:
			word.ZHT.Word = updatingSet[i].ZHT.Word
			word.ZHT.Definition = updatingSet[i].ZHT.Definition
			word.ZHT.Romanji = updatingSet[i].ZHT.Romanji
			word.ZHS.Word = updatingSet[i].ZHS.Word
			word.ZHS.Definition = updatingSet[i].ZHS.Definition
			word.ZHS.Romanji = updatingSet[i].ZHS.Romanji
		case JapaneseKey:
			word.JA.Word = updatingSet[i].JA.Word
			word.JA.Definition = updatingSet[i].JA.Definition
			word.JA.Romanji = updatingSet[i].JA.Romanji
		}

		updated[i] = word

	}

	now := time.Now().Format(time.RFC3339)
	if err := structToJSON(updated, fmt.Sprintf("masterlist_%s.json", now)); err != nil {
		return err
	}

	return nil
}
