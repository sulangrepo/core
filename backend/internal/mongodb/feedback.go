package mongodb

import (
	"github.com/sulangrepo/core/backend/internal/logger"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
)

// WordFeedback exported
type WordFeedback struct {
	ID                        uint64 `bson:"_id,omitempty" json:"id"`
	WordID                    uint64 `bson:"wordId" json:"wordId"`
	UserID                    uint64 `bson:"userId" json:"userId"`
	SuggestedWord             string `bson:"suggestedWord" json:"suggestedWord"`
	SuggestedDefinitionNative string `bson:"suggestedDefNative" json:"suggestedDefNative"`
	SuggestedDefinitionEn     string `bson:"suggestedDefEn" json:"suggestedDefEn"`
}

func (s *Session) makeWFQuery(userID uint64) *mongo.SingleResult {
	cond := bson.M{"_id": userID}
	return s.mongoDB.Collection(colFeedback).FindOne(*s.ctx, cond)
}

// CheckPostability exported
func (s *Session) CheckPostability(userID, wordID uint64) error {
	u := &WordFeedback{}
	cond := bson.M{
		"wordId": wordID,
		"userId": userID,
	}

	err := s.mongoDB.Collection(colFeedback).FindOne(*s.ctx, cond).Decode(&u)

	if err == mongo.ErrNoDocuments {
		return nil
	}
	return ErrorDuplicateKey
}

// CreateWordFeedback exported
func (s *Session) CreateWordFeedback(wordID, userID uint64, suggestedWord, suggestedDefNative string) (*WordFeedback, error) {

	id, err := s.NewFeedbackID()
	if err != nil {
		return nil, ErrorDatabase
	}

	wf := &WordFeedback{
		ID:                        id,
		UserID:                    userID,
		WordID:                    wordID,
		SuggestedWord:             suggestedWord,
		SuggestedDefinitionNative: suggestedDefNative,
	}

	_, err = s.mongoDB.Collection(colFeedback).InsertOne(*s.ctx, wf)
	if err != nil {
		logger.Error("[MONGO] Failed to insert feedback: %s", err.Error())
		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}
		return nil, err
	}

	return wf, nil
}

// CreateNewWordFeedback exported
func (s *Session) CreateNewWordFeedback(userID uint64, suggestedWord, suggestedDefNative, suggestedDefEn string) (*WordFeedback, error) {
	id, err := s.NewFeedbackID()
	if err != nil {
		return nil, err
	}

	wf := &WordFeedback{
		ID:                        id,
		UserID:                    userID,
		SuggestedWord:             suggestedWord,
		SuggestedDefinitionNative: suggestedDefNative,
		SuggestedDefinitionEn:     suggestedDefEn,
	}

	_, err = s.mongoDB.Collection(colFeedback).InsertOne(*s.ctx, wf)
	if err != nil {
		logger.Error("[MONGO] Failed to insert feedback: %s", err.Error())
		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}
		return nil, err
	}

	return wf, nil
}
