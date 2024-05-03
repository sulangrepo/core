package main

import (
	"context"
	"fmt"
	"net"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/sulangrepo/core/nimbus/internal/config"
	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
	sulang "github.com/sulangrepo/core/nimbus/internal/server"
)

// go build -ldflags "-X main.version=1.0.0"
var version = "DEVEL"

func main() {
	var server *gin.Engine

	logger.InitServiceLogger(config.GetBool("api.use_syslog"), logger.LogLevel(config.GetInt("api.log_level")), "sulang")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	client, err := mongodb.Init(ctx, config.GetString("sulangdb.uri"))
	if err != nil {
		logger.Fatal("Failed to connect to MongoDB Atlas. Exiting...")
		os.Exit(1)
	}

	defer func() {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		if err := client.Disconnect(ctx); err != nil {
			logger.Error("Failed to disconnect mongo client: %v", err)
			panic(err)
		}
		cancel()
	}()

	ctx2, cancel2 := context.WithTimeout(context.Background(), 5*time.Second)
	if err := mongodb.InitIndexes(ctx2); err != nil {
		logger.Error("Failed to index collections: %v", err)
		panic(err)
	}
	cancel2()

	server = sulang.NewAPIServer(version)

	var l net.Listener

	if server == nil {
		logger.Fatal("Failed to set up server. Exiting...")
		os.Exit(1)
	}

	hostPort := fmt.Sprintf("%s:%d", config.GetString("api.host"), config.GetInt("api.port"))

	logger.Info("Starting server on %v", hostPort)

	l, err = net.Listen("tcp", hostPort)
	defer l.Close()

	err = http.Serve(l, server)
	if err != nil {
		logger.Fatal("Failied to start HTTP server: %s", err.Error())
		os.Exit(1)
	}
}
