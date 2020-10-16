package utils

import (
	"encoding/csv"
	"encoding/json"
	"errors"
	"io/ioutil"
	"os"

	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
)

// SeedWords injects all words into mongo from data.json.
func SeedWords(sess *mongodb.Session) error {

	file, err := ioutil.ReadFile("data.json")
	if err != nil {
		logger.Error("Failed to read JSON file: %s", err.Error())
		return err
	}

	var obj []mongodb.Word
	err = json.Unmarshal(file, &obj)
	if err != nil {
		logger.Error("Failed to unmarshal JSON file to struct: %s", err.Error())
		return err
	}

	for i := 0; i < len(obj); i++ {
		newWord := mongodb.Word{
			ID:             uint64(i) + 1,
			EN:             obj[i].EN,
			JA:             obj[i].JA,
			KO:             obj[i].KO,
			ES:             obj[i].ES,
			ZHS:            obj[i].ZHS,
			ZHT:            obj[i].ZHT,
			Origin:         obj[i].Origin,
			Classification: obj[i].Classification,
			Category:       obj[i].Category,
			Image:          obj[i].Image,
			Premium:        obj[i].Premium,
		}
		logger.Debug("Inserting word #%d", i)
		sess.CreateWordBackdoor(newWord)
	}

	return nil
}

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

func generateWordOutputJSON(wordOutput []mongodb.Word) error {
	output, err := json.Marshal(wordOutput)
	if err != nil {
		logger.Error("Failed to marshal word set to JSON: %s", err.Error())
		return err
	}
	err = ioutil.WriteFile("output.json", output, 0644)
	if err != nil {
		return err
	}
	return nil
}

// UpdateJSONRomaji updates a key for a language based on current data.json
// and input json file.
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
			case "zh_t":
				if uw.ZHT.Word == iw.ZHT.Word && iw.ZHT.Word != "" {
					uw.ZHT.Romanji = iw.ZHT.Romanji
					originalSet[index1] = uw
					logger.Debug("[ZHT] Successfully replaced [%s] with [%s].", ow.ZHT.Romanji, uw.ZHT.Romanji)
					logger.Debug("[ZHT] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			case "zh_s":
				if uw.ZHS.Word == iw.ZHS.Word && iw.ZHS.Word != "" {
					uw.ZHS.Romanji = iw.ZHS.Romanji
					originalSet[index1] = uw
					logger.Debug("[ZHS] Successfully replaced [%s] with [%s].", ow.ZHS.Romanji, uw.ZHS.Romanji)
					logger.Debug("[ZHS] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			case "ko":
				if uw.KO.Word == iw.KO.Word && iw.KO.Word != "" {
					uw.KO.Romanji = iw.KO.Romanji
					originalSet[index1] = uw
					logger.Debug("[KO] Successfully replaced [%s] with [%s].", ow.KO.Romanji, uw.KO.Romanji)
					logger.Debug("[KO] OSet Index: %d | ISet Index: %d.", index1, index2)
				}
			case "ja":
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

	if err = generateWordOutputJSON(newSet); err != nil {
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

	if err = generateWordOutputJSON(newSet); err != nil {
		return err
	}

	return nil
}

// SeedRootPlaylist adds a root playlist to the database.
func SeedRootPlaylist(sess *mongodb.Session) {

	var ws []mongodb.Word
	var fws []mongodb.Word

	file, err := ioutil.ReadFile("data.json")
	if err != nil {
		logger.Error("Failed to read JSON file: %s", err.Error())
		return
	}

	err = json.Unmarshal(file, &ws)
	if err != nil {
		logger.Error("Failed to unmarshall JSON file: %s", err.Error())
		return
	}

	for i := 0; i < len(ws); i++ {
		if ws[i].Category == "food" {
			nw := mongodb.Word{
				ID:             uint64(i) + 1,
				EN:             ws[i].EN,
				JA:             ws[i].JA,
				KO:             ws[i].KO,
				ZHS:            ws[i].ZHS,
				ZHT:            ws[i].ZHT,
				ES:             ws[i].ES,
				Origin:         ws[i].Origin,
				Classification: ws[i].Classification,
				Category:       ws[i].Category,
				Image:          ws[i].Image,
				Premium:        ws[i].Premium,
			}
			fws = append(fws, nw)
		}
	}

	sess.CreatePlaylistBackdoor(35, "Food!", fws)
}

<<<<<<< HEAD
=======
// RetrieveUserEmailsAndWriteCSV writes a CSV for all user emails
func RetrieveUserEmailsAndWriteCSV(sess *mongodb.Session) error {
	users, err := sess.FindUsers()
	if err != nil {
		logger.Error("Failed to find users: %s", err.Error())
		return err
	}

	file, err := os.Create("emailList.csv")
	if err != nil {
		logger.Fatal("failed to create CSV file: %s", err.Error())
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

>>>>>>> 713910d72d086f6afc6ba4a4a557446396120f10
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
