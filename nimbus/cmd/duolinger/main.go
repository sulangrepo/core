package main

import (
	"context"
	"os"
	"time"

	"github.com/sulangrepo/core/nimbus/internal/config"
	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
	"github.com/sulangrepo/core/nimbus/internal/utils"
)

var (
	dropWords                = false
	seedWords                = false
	generateMasterListJSON   = false
	generateMasterListCSV    = false
	runWordCSVGenerator      = false
	generateEmailCSV         = false
	runRomajiUpdater         = false
	runTargetLanguageUpdater = false
	runChineseWordUpdater    = false
	runFavoriteCountRestorer = false
	runWordCorrecter         = true
	targetLanguage           = "zh_s"
	inputJSONFileName        = "input.json"
	defaultDataJSONFileName  = "masterlist.json"
	//defaultChineseCSVFileName  = "chinese.csv"
	defaultJapaneseCSVFileName = "ja.csv"
	//defualtKoreanCSVFileName   = "ko.csv"
	//defaultSpanishCSVFileNamme = "es.csv"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	client, err := mongodb.Init(ctx, config.GetString("sulangdb.uri"))
	if err != nil {
		logger.Error("Failed to initialize mongo.")
		os.Exit(1)
	}

	defer func() {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		if err := client.Disconnect(ctx); err != nil {
			logger.Error("Failed to disconnect mongo client: %v", err)
		}
		cancel()
	}()

	sess := mongodb.NewSession()
	defer sess.Close()

	if generateMasterListJSON {
		if err := utils.ProduceMasterJSONFileFromStructs(sess, ""); err != nil {
			logger.Debug("Error in ProduceMasterJSONFileFromStructs (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if generateMasterListCSV {
		if err := utils.GenerateMasterListCSVFromDatabase(sess, ""); err != nil {
			logger.Debug("Error in GenerateMasterListCSVFromDatabase (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if dropWords {
		if err := sess.DropWordCollection(); err != nil {
			logger.Debug("Error in DropWordCollection (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if seedWords {
		if err := utils.SeedWords(sess, defaultDataJSONFileName); err != nil {
			logger.Debug("Error in SeedWords (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if runRomajiUpdater {
		if err := utils.UpdateJSONRomaji(defaultDataJSONFileName, inputJSONFileName, targetLanguage); err != nil {
			logger.Debug("Error in UpdateJSONRomaji (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if runChineseWordUpdater {
		if err := utils.UpdateChineseWordContent("chinese_en_words.csv", defaultDataJSONFileName); err != nil {
			logger.Debug("Error in UpdateChineseWordContent (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if runTargetLanguageUpdater {
		if err := utils.UpdateTargetLanguageWordContent(defaultJapaneseCSVFileName, defaultDataJSONFileName, utils.JapaneseKey); err != nil {
			logger.Debug("Error in UpdateTargetLanguageWordContent (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if runFavoriteCountRestorer {
		if err := utils.RestoreWordFavoriteCounts(defaultDataJSONFileName, inputJSONFileName); err != nil {
			logger.Debug("Error in RestoreWordFavoriteCounts (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if generateEmailCSV {
		if err := utils.RetrieveUserEmailsAndWriteCSV(sess, ""); err != nil {
			logger.Debug("Error in RetrieveUserEmailsAndWriteCSV (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if runWordCSVGenerator {
		if err := utils.WriteCSVForTargetLanguage(sess, "", utils.ChineseKey); err != nil {
			logger.Debug("Error in RetrieveChineseEnglishContentAndWriteCSV (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if runWordCorrecter {
		if err := utils.UpdateTargetRomajiLangWordsAndDefinitions(sess, defaultDataJSONFileName, utils.JapaneseKey); err != nil {
			logger.Debug("Error in UpdateTargetRomajiLangWordsAndDefinitions (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

}
