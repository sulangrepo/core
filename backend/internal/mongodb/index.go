package mongodb

import (
	"context"

	"github.com/sulangrepo/core/backend/internal/logger"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

const (
	userIndexName       = "indexUsersById"
	wordIndexName       = "indexWordsId"
	playlistIndexName   = "indexPlaylistByUserId"
	nonceIndexName      = "indexNoncesById"
	wordActionIndexName = "indexWordActionsByWordId"
	feedbackIndexName   = "indexFeedbackById"
)

// InitIndexes indexes mongodb sulangdb
func InitIndexes(ctx context.Context) error {

	logger.Info("Initializing the collection indexing process")

	sess := NewSession()
	defer sess.Close()
	sess.ctx = &ctx

	logger.Info("Indexing Users...")
	if err := sess.IndexUsers(); err != nil {
		return err
	}

	logger.Info("Indexing Words...")
	if err := sess.IndexWords(); err != nil {
		return err
	}

	logger.Info("Indexing Word Actions...")
	if err := sess.IndexWordActions(); err != nil {
		return err
	}

	logger.Info("Indexing Playlists...")
	if err := sess.IndexPlaylists(); err != nil {
		return err
	}

	logger.Info("Indexing Feedback...")
	if err := sess.IndexFeedback(); err != nil {
		return err
	}

	logger.Info("Indexing Nonces...")
	if err := sess.IndexNonces(); err != nil {
		return err
	}

	logger.Info("Indexing Complete")
	return nil
}

// IndexUsers exported
func (s *Session) IndexUsers() error {

	indexModel := mongo.IndexModel{
		Keys:    bson.M{"_id": 1},
		Options: options.Index().SetName(userIndexName),
	}

	opts := options.CreateIndexes()

	iv := s.mongoDB.Collection(colUsers).Indexes()
	_, err := iv.CreateOne(*s.ctx, indexModel, opts)
	if err != nil {
		logger.Error("[MONGO] Failed to index Users: %s", err.Error())
		return ErrorDatabase
	}
	return nil
}

// IndexWords exported
func (s *Session) IndexWords() error {

	indexModel := mongo.IndexModel{
		Keys:    bson.M{"_id": 1},
		Options: options.Index().SetName(wordIndexName),
	}

	opts := options.CreateIndexes()

	iv := s.mongoDB.Collection(colWords).Indexes()
	_, err := iv.CreateOne(*s.ctx, indexModel, opts)
	if err != nil {
		logger.Error("[MONGO] Failed to index Words: %s", err.Error())
		return ErrorDatabase
	}
	return nil
}

// IndexWordActions exported
func (s *Session) IndexWordActions() error {

	indexModel := mongo.IndexModel{
		Keys:    bson.M{"wordId": 1},
		Options: options.Index().SetName(wordActionIndexName),
	}

	opts := options.CreateIndexes()

	iv := s.mongoDB.Collection(colWords).Indexes()
	_, err := iv.CreateOne(*s.ctx, indexModel, opts)
	if err != nil {
		logger.Error("[MONGO] Failed to index Word Actions: %s", err.Error())
		return ErrorDatabase
	}
	return nil
}

// IndexPlaylists exported
func (s *Session) IndexPlaylists() error {

	indexModel := mongo.IndexModel{
		Keys:    bson.M{"userId": 1},
		Options: options.Index().SetName(playlistIndexName),
	}

	iv := s.mongoDB.Collection(colPlaylists).Indexes()

	opts := options.CreateIndexes()

	_, err := iv.CreateOne(*s.ctx, indexModel, opts)
	if err != nil {
		logger.Error("[MONGO] Failed to index Playlists: %s", err.Error())
		return ErrorDatabase
	}
	return nil
}

// IndexFeedback exported
func (s *Session) IndexFeedback() error {
	t := true

	index := mongo.IndexModel{
		Keys: bson.M{"id": 1},
		Options: &options.IndexOptions{
			Unique:     &t,
			Background: &t,
			Sparse:     &t,
		},
	}

	iv := s.mongoDB.Collection(colFeedback).Indexes()
	_, err := iv.CreateOne(*s.ctx, index)
	if err != nil {
		logger.Error("[MONGO] Failed to index feedback: %s", err.Error())
		return ErrorDatabase
	}
	return nil
}

func (s *Session) IndexNonces() error {
	expiry := int32(1)
	index := mongo.IndexModel{
		Keys: bson.M{"expirationTime": 1},
		Options: &options.IndexOptions{
			ExpireAfterSeconds: &expiry,
		},
	}
	opts := options.CreateIndexes()

	iv := s.mongoDB.Collection(colNonces).Indexes()
	_, err := iv.CreateOne(*s.ctx, index, opts)
	if err != nil {
		logger.Error("[MONGO] Failed to index feedback: %s", err.Error())
		return ErrorDatabase
	}
	return nil
}
