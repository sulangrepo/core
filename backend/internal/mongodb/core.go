package mongodb

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/sulangrepo/core/backend/internal/config"
	"github.com/sulangrepo/core/backend/internal/logger"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
	"go.mongodb.org/mongo-driver/mongo/readconcern"
	"go.mongodb.org/mongo-driver/mongo/readpref"
)

// ErrorDatabase exported
var (
	rootMongoClient     *mongo.Client
	rootMongoSession    *mongo.Session
	rootMongoCtx        *context.Context
	ErrorGeneric        = errors.New("unknown error")
	ErrorDatabase       = errors.New("database error")
	ErrorNotFound       = errors.New("not found")
	ErrorDuplicateKey   = errors.New("duplicate key")
	ErrorUnsupported    = errors.New("unsupported")
	ErrorSuspended      = errors.New("suspended")
	ErrorInvalidKey     = errors.New("invalid key")
	ErrorKeyNotFound    = errors.New("key not found")
	ErrorObjectTooLarge = errors.New("object too large")
	ErrorUsageLimit     = errors.New("usage limit")
	ErrorForeignKey     = errors.New("foreign key error")
	ErrorDisallowedSort = errors.New("disallowed sort")
)

const (
	colWords       = "words"
	colUsers       = "users"
	colUserActions = "userActions"
	colPlaylists   = "playlists"
	colCounters    = "counters"
	colFeedback    = "feedback"
	colNonces      = "nonces"
)

// Session exported
type Session struct {
	mongoSess *mongo.Session
	mongoDB   *mongo.Database
	ctx       *context.Context
}

// Init exported
func Init(ctx context.Context, url string) (*mongo.Client, error) {

	if rootMongoSession != nil {
		return nil, errors.New("root MongoSession exists")
	}

	client, err := mongo.Connect(ctx, options.Client().ApplyURI(url))
	if err != nil {
		logger.Error("Failed to create client and connect: %s", err.Error())
		return nil, err
	}

	if err := client.Ping(ctx, readpref.Primary()); err != nil {
		// Can't connect to Mongo server
		logger.Error("Error pinging DB: %s", err.Error())
		panic(err)
	}

	opts := options.Session().SetDefaultReadConcern(readconcern.Majority())
	s, err := client.StartSession(opts)

	if err != nil {
		logger.Error("Failed to start a mongo session: %s", err.Error())
		return nil, err
	}

	defer s.EndSession(context.TODO())

	rootMongoSession = &s
	rootMongoClient = client
	rootMongoCtx = &ctx
	if config.ProdModeEnabled {
		logger.Debug("Successfully to connected to MongoDB in production mode and pinged")
	} else {
		logger.Debug("Successfully to connected to MongoDB in development mode and pinged")
	}
	return client, nil
}

// NewSession exported
func NewSession() *Session {
	if rootMongoSession == nil {
		logger.Error("[MONGODB] root mongo session is nil")
		return nil
	}
	sess := new(Session)
	opts := options.Session().SetDefaultReadConcern(readconcern.Majority())
	s, err := rootMongoClient.StartSession(opts)
	if err != nil {
		logger.Error("[MONGODB] root client failed to start session: %s", err.Error())
		return nil
	}

	defer s.EndSession(*rootMongoCtx)

	sess.mongoSess = &s
	sess.mongoDB = rootMongoClient.Database(config.GetString("sulangdb.db_name"))
	sess.ctx = new(context.Context)
	return sess
}

// Close exported
func (s *Session) Close() {
	mgoSess := *s.mongoSess
	mgoSess.EndSession(context.TODO())
}

// UpdateFields is a generic map string interface for updating documents
type UpdateFields map[string]interface{}

// Has checks if key "name" is present in map
func (u UpdateFields) Has(name string) bool {
	_, ok := u[name]
	return ok
}

// Get retrieves the value of a key "name"
func (u UpdateFields) Get(name string) interface{} {
	return u[name]
}

// Set sets the value of a key "name" with "value"
func (u UpdateFields) Set(name string, value interface{}) {
	u[name] = value
}

// IsMongoDupKey exported
func IsMongoDupKey(err error) bool {
	wce, ok := err.(mongo.WriteConcernError)
	if !ok {
		return false
	}
	return wce.Code == 11000 || wce.Code == 11001 || wce.Code == 12582 || wce.Code == 16460 && strings.Contains(wce.Message, " E11000 ")
}

// ValidateFields is a high level validator that is currently not used.
func ValidateFields(allowableFields []string, fields []string) bool {
	allowableMap := map[string]string{}
	for _, a := range allowableFields {
		allowableMap[a] = ""
		allowableMap[fmt.Sprintf("-%s", a)] = ""
	}
	for _, f := range fields {
		if _, ok := allowableMap[f]; !ok {
			return false
		}
	}
	return true
}
