package utils

import (
	"encoding/json"
	"io/ioutil"

	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
)

// SeedWords injects all words into mongo from data.json.
func SeedWords(sess *mongodb.Session, fn string) error {

	file, err := ioutil.ReadFile(fn)
	if err != nil {
		logger.Error("Failed to read JSON file %s: %s", fn, err.Error())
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

// SeedRootPlaylist adds a root playlist to the database.
func SeedRootPlaylist(sess *mongodb.Session, fn string) {

	var ws []mongodb.Word
	var fws []mongodb.Word

	file, err := ioutil.ReadFile(fn)
	if err != nil {
		logger.Error("Failed to read JSON file %s: %s", fn, err.Error())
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
