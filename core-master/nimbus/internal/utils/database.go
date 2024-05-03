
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
func UpdateJSONRomaji(originalJSONFile, inputJSONFile, language string) error {

	if originalJSONFile == "" {
		return errors.New("invalid original JSON file name. not found")
	}

	if inputJSONFile == "" {
		return errors.New("invalid input JSON file name. Not found")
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
func RestoreWordFavoriteCounts(originalJSONFile, inputJSONFile string) error {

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

func runBehaviorValidationOnUserDataSet(inputJSONFile string) error {

	users, err := readJSONFileIntoUserDataset(inputJSONFile)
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

func UpdateChineseWordContent(csvFile, masterListJSON string) error {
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

func UpdateTargetLanguageWordContent(csvFile, masterListJSON, targetLang string) error {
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
		if updatingSet != nil {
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

	}

	now := time.Now().Format(time.RFC3339)
	if err := structToJSON(updated, fmt.Sprintf("masterlist_%s.json", now)); err != nil {
		return err
	}

	return nil
}

func UpdateTargetRomajiLangWordsAndDefinitions(sess *mongodb.Session, masterListName, targetLang string) error {
	masterListStructure, err := readJSONFileIntoWordStruct(masterListName)
	if err != nil {
		return err
	}
	for _, word := range masterListStructure {
		original, err := sess.FindWordByEnglishName(word.EN.Word)
		if err != nil {
			logger.Warn("Failed to find word via English context (%s): %v", word.EN.Word, err)
			continue
		}
		uf := mongodb.UpdateFields{}
		switch targetLang {
		case JapaneseKey:
			if word.JA.Word != original.JA.Word {
				uf.Set("JA.Word", word.JA.Word)
			}
			if word.JA.Definition != original.JA.Definition {
				uf.Set("JA.Definition", word.JA.Definition)
			}
			if word.JA.Romanji != original.JA.Romanji {
				uf.Set("JA.Romaji", word.JA.Romanji)
			}
		case ChineseKey:
			if word.ZHS.Word != original.ZHS.Word {
				uf.Set("ZHS.Word", word.ZHS.Word)
			}
			if word.ZHS.Definition != original.ZHS.Definition {
				uf.Set("ZHS.Definition", word.ZHS.Definition)
			}
			if word.ZHS.Romanji != original.ZHS.Romanji {
				uf.Set("ZHS.Romaji", word.ZHS.Romanji)
			}
			if word.ZHT.Word != original.ZHT.Word {
				uf.Set("ZHT.Word", word.ZHT.Word)
			}
			if word.ZHT.Definition != original.ZHT.Definition {
				uf.Set("ZHT.Definition", word.ZHT.Definition)
			}
			if word.ZHT.Romanji != original.ZHT.Romanji {
				uf.Set("ZHT.Romaji", word.ZHT.Romanji)
			}
		default:
		}
		//	Perform updates
		_, err = sess.UpdateWord(original.ID, uf)
		if err != nil {
			logger.Warn("Failed to update word via mongo update handler: %v", err)
			continue
		}
		if len(uf) != 0 {
			logger.Info("Successfully updated word #%d's %s (%s) via mongo update handler!", word.ID, targetLang, word.EN.Word)
		}
	}

	return nil
}
