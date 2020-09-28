package mongodb

import (
	"github.com/sulangrepo/core/backend/internal/logger"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
)

// WordAction exported
type WordAction struct {
	WordID    uint64 `bson:"wordId" json:"wordId"`
	Favorited bool   `bson:"favorited" json:"favorited"`
	Mastery   uint64 `bson:"mastery" json:"mastery"`
	Comment   string `bson:"comment" jsonn:"comment"`
}

func (s *Session) makeWordActionQuery(userID uint64) *mongo.SingleResult {
	cond := bson.M{"_id": userID}
	return s.mongoDB.Collection(colUsers).FindOne(*s.ctx, cond)
}

// FindWordAction exported
func (s *Session) FindWordAction(userID, wordID uint64) (*WordAction, error) {
	var wa struct {
		WordActions []WordAction `bson:"wordActions"`
	}

	cond := bson.M{
		"_id":         userID,
		"wordActions": bson.M{"$elemMatch": bson.M{"wordId": wordID}},
	}

	err := s.mongoDB.Collection(colUsers).FindOne(*s.ctx, cond).Decode(&wa)

	if err != nil {
		logger.Error("[MONGO] Failed to fetch word action: %s", err.Error())
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}

		return nil, ErrorDatabase
	}

	for _, w := range wa.WordActions {
		if w.WordID == wordID {
			return &w, nil
		}
	}
	return nil, ErrorNotFound
}

// FindWordActions exported
func (s *Session) FindWordActions(userID uint64) ([]WordAction, error) {
	var wa struct {
		WordActions []WordAction `bson:"wordActions"`
	}

	cond := bson.M{
		"_id": userID,
	}

	err := s.mongoDB.Collection(colUsers).FindOne(*s.ctx, cond).Decode(&wa)
	if err != nil {
		logger.Error("[MONGO] Failed to fetch word actions: %s", err.Error())
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}

		return nil, err
	}

	if wa.WordActions == nil {
		return []WordAction{}, nil
	}

	return wa.WordActions, nil
}

// CreateUserWordAction exported
func (s *Session) CreateUserWordAction(userID uint64, w *Word) (*WordAction, error) {
	var was struct {
		WordActions []WordAction `bson:"wordActions"`
	}

	cond := bson.M{
		"wordActions": bson.M{"wordId": w.ID},
	}

	err := s.mongoDB.Collection(colUsers).FindOne(*s.ctx, cond).Decode(&was)
	if err != nil {
		if err != mongo.ErrNoDocuments {
			return nil, ErrorDatabase
		}
	}

	if len(was.WordActions) != 0 {
		return nil, ErrorDuplicateKey
	}
	wa := bson.M{
		"wordId":    w.ID,
		"favorited": true,
		"mastery":   0,
	}

	filter := bson.M{
		"_id": userID,
	}

	change := bson.M{
		"$push": bson.M{"wordActions": wa},
	}

	_, err = s.mongoDB.Collection(colUsers).UpdateOne(*s.ctx, filter, change)
	if err != nil {
		logger.Error("[MONGO] Failed to update user actions %d: %s", userID, err.Error())
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}

		return nil, ErrorDatabase
	}
	return s.FindWordAction(userID, w.ID)
}

// UpdateWordAction exported
func (s *Session) UpdateWordAction(userID, wordID uint64, u UpdateFields) (*WordAction, error) {
	var wa WordAction
	filter := bson.M{
		"_id":                userID,
		"wordActions.wordId": wordID,
	}

	fields := bson.M{}

	if u.Has("Favorited") {
		fields["wordActions.$.favorited"] = u.Get("Favorited")
	}

	if u.Has("Comment") {
		fields["wordActions.$.comment"] = u.Get("Comment")
	}

	change := bson.M{"$set": fields}
	err := s.mongoDB.Collection(colUsers).FindOneAndUpdate(*s.ctx, filter, change).Decode(&wa)
	if err != nil {
		logger.Error("[MONGO] Failed to update user %d word %d: %s", userID, wordID, err.Error())
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}
		return nil, ErrorDatabase
	}
	return s.FindWordAction(userID, wordID)
}
