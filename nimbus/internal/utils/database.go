package utils

import (
	"errors"

	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
)

const (
	defaultOutputJSONFileName = "output.json"
	koreanKey                 = "ko"
	traditionalChineseKey     = "zh_t"
	simplifiedChineseKey      = "zh_s"
	japaneseKey               = "ja"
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
			case traditionalChineseKey:
				if uw.ZHT.Word == iw.ZHT.Word && iw.ZHT.Word != "" {
					uw.ZHT.Romanji = iw.ZHT.Romanji
					originalSet[index1] = uw
					logger.Debug("[ZHT] Successfully replaced [%s] with [%s].", ow.ZHT.Romanji, uw.ZHT.Romanji)
					logger.Debug("[ZHT] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			case simplifiedChineseKey:
				if uw.ZHS.Word == iw.ZHS.Word && iw.ZHS.Word != "" {
					uw.ZHS.Romanji = iw.ZHS.Romanji
					originalSet[index1] = uw
					logger.Debug("[ZHS] Successfully replaced [%s] with [%s].", ow.ZHS.Romanji, uw.ZHS.Romanji)
					logger.Debug("[ZHS] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			case koreanKey:
				if uw.KO.Word == iw.KO.Word && iw.KO.Word != "" {
					uw.KO.Romanji = iw.KO.Romanji
					originalSet[index1] = uw
					logger.Debug("[KO] Successfully replaced [%s] with [%s].", ow.KO.Romanji, uw.KO.Romanji)
					logger.Debug("[KO] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			case japaneseKey:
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

	if err = toJSON(newSet, defaultOutputJSONFileName); err != nil {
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

	if err = toJSON(newSet, defaultOutputJSONFileName); err != nil {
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
