package mongodb

import (
	"github.com/sulangrepo/core/backend/internal/logger"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
)

// exported
const (
	CounterWordID     = "wordId"
	CounterUserID     = "userId"
	CounterPlaylistID = "playlistId"
	CounterFeedbackID = "feedbackId"
)

type (
	// Counter exported
	Counter struct {
		ID  string `bson:"_id"`
		Seq uint64 `bson:"seq"`
	}
)

func getNextSequence(s *Session, name string) (uint64, error) {
	// opts := options.Update().SetUpsert(true)
	filter := bson.M{"_id": name}
	change := bson.M{
		"$inc": bson.M{
			"seq": 1,
		},
	}

	c := &Counter{}
	err := s.mongoDB.Collection(colCounters).FindOneAndUpdate(*s.ctx, filter, change).Decode(&c)
	if err == mongo.ErrNoDocuments {
		logger.Error("[MONGO] Initializing counter %s", name)
		c.ID = name
		c.Seq = 1
		_, err = s.mongoDB.Collection(colCounters).InsertOne(*s.ctx, c)
	}

	if err != nil {
		logger.Error("[MONGO] Counter update failed: %s", err.Error())
		return 0, err
	}
	return c.Seq, nil
}

// NewWordID exported
func (s *Session) NewWordID() (uint64, error) {
	return getNextSequence(s, CounterWordID)
}

// NewUserID exported
func (s *Session) NewUserID() (uint64, error) {
	return getNextSequence(s, CounterUserID)
}

// NewPlaylistID exported
func (s *Session) NewPlaylistID() (uint64, error) {
	return getNextSequence(s, CounterPlaylistID)
}

// NewFeedbackID exported
func (s *Session) NewFeedbackID() (uint64, error) {
	return getNextSequence(s, CounterFeedbackID)
}
