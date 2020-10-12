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
	runWordInjector          = false
	runRomajiUpdater         = false
	runFavoriteCountRestorer = false
	runEmailGatherer         = true
	targetLanguage           = "zh_s"
	inputJSONFileName        = "input.json"
	originalJSONFileName     = "data.json"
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

	if runWordInjector {
		if err := utils.SeedWords(sess); err != nil {
			logger.Debug("Error in SeedWords handler (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if runRomajiUpdater {
		if err := utils.UpdateJSONRomaji(sess, originalJSONFileName, inputJSONFileName, targetLanguage); err != nil {
			logger.Debug("Error in UpdateJSONRomaji handler (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if runFavoriteCountRestorer {
		if err := utils.RestoreWordFavoriteCounts(sess, originalJSONFileName, inputJSONFileName); err != nil {
			logger.Debug("Error in RestoreWordFavoriteCounts handler (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

	if runEmailGatherer {
		if err := utils.RetrieveUserEmailsAndWriteCSV(sess); err != nil {
			logger.Debug("Error in RestoreWordFavoriteCounts handler (%s), exiting...", err.Error())
			os.Exit(1)
		}
	}

}
