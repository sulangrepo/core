package mongodb

import (
	"github.com/sulangrepo/core/backend/internal/logger"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// exported
const (
	EN = "en"
	JA = "ja"
)

type (
	WordAccuracyScore struct {
		ID              uint64  `bson:"id," json:"id"`
		AverageAccuracy float64 `bson:"avgAccuracy," json:"avgAccuracy"`
	}

	Playlist struct {
		ID                          uint64              `bson:"_id,omitempty" json:"id"`
		UserID                      uint64              `bson:"userId" json:"userId"`
		Name                        string              `bson:"name" json:"name"`
		WordSet                     []Word              `bson:"wordSet" json:"wordSet"`
		TotalFlashcardAttempts      uint64              `bson:"totalFCAttempts" json:"totalFCAttempts"`
		TotalMultipleChoiceAttempts uint64              `bson:"totalMCAttempts" json:"totalMCAttempts"`
		TotalWordFlipAttempts       uint64              `bson:"totalWFAttempts" json:"totalWFAttempts"`
		AvgFlashcardAccuracy        float64             `bson:"avgFCAccuracy" json:"avgFCAccuracy"`
		AvgMultipleChoiceAccuracy   float64             `bson:"avgMCAccuracy" json:"avgMCAccuracy"`
		BestWordFlipCompletiontime  float64             `bson:"bestWFCompletionTime,omitempty" json:"bestWFCompletionTime"`
		WordAccuracySet             []WordAccuracyScore `bson:"wordAccuracyScore,omitempty" json:"wordAccuracyScore"`
		Public                      bool                `bson:"public" json:"public"`
		Tags                        []string            `bson:"tags" json:"tags"`
	}
)

func (s *Session) makePlaylistQuery(playlistID uint64) *mongo.SingleResult {
	cond := bson.M{"_id": playlistID}
	return s.mongoDB.Collection(colPlaylists).FindOne(*s.ctx, cond)
}

// GetUserPlaylists exported
func (s *Session) GetUserPlaylists(userID uint64) ([]Playlist, error) {
	var playlistSet []Playlist
	var playlist Playlist

	cond := bson.M{
		"userId": userID,
	}
	cursor, err := s.mongoDB.Collection(colPlaylists).Find(*s.ctx, cond)

	if err != nil {
		logger.Error("[MONGO] Failed to lookup user %d's playlists: %s", userID, err.Error())
		if err == mongo.ErrNilDocument {
			return nil, ErrorNotFound
		}
		return nil, err
	}

	for cursor.Next(*s.ctx) {
		cursor.Decode(&playlist)
		playlistSet = append(playlistSet, playlist)
	}

	return playlistSet, nil
}

// GetAllPlaylists exported
func (s *Session) GetAllPlaylists() ([]Playlist, error) {
	var playlistSet []Playlist
	var playlist Playlist
	cond := bson.M{}

	opts := options.Find()
	opts.SetSort(map[string]int{"when": -1})

	cursor, err := s.mongoDB.Collection(colPlaylists).Find(*s.ctx, cond, opts)

	if err != nil {
		logger.Error("[MONGO] Failed to lookup all playlists: %s", err.Error())
		if err == mongo.ErrNilDocument {
			return nil, ErrorNotFound
		}
		return nil, ErrorDatabase
	}

	for cursor.Next(*s.ctx) {
		cursor.Decode(&playlist)
		playlistSet = append(playlistSet, playlist)
	}

	return playlistSet, nil
}

// GetPlaylist exported
func (s *Session) GetPlaylist(id uint64, premiumUser bool) (*Playlist, error) {
	p := &Playlist{}
	cond := bson.M{
		"_id": id,
	}
	err := s.mongoDB.Collection(colPlaylists).FindOne(*s.ctx, cond).Decode(&p)

	if err != nil {
		logger.Error("[MONGO] Failed to lookup playlist %d: %s", id, err.Error())
		if err == mongo.ErrNilDocument {
			return nil, ErrorNotFound
		}
		return nil, err
	}

	// hide their accuracy score if non-premium
	if !premiumUser {
		p.WordAccuracySet = []WordAccuracyScore{}
	}
	return p, nil
}

// CreatePlaylist exported
func (s *Session) CreatePlaylist(userID uint64, name string, wordSet []Word) (*Playlist, error) {

	id, err := s.NewPlaylistID()
	if err != nil {
		return nil, ErrorDatabase
	}

	p := &Playlist{
		ID:      id,
		UserID:  userID,
		Name:    name,
		WordSet: wordSet,
		Public:  false,
	}

	_, err = s.mongoDB.Collection(colPlaylists).InsertOne(*s.ctx, p)
	if err != nil {
		logger.Error("[MONGO] Failed to insert playlist: %s", err.Error())
		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}
		return nil, err
	}

	return p, nil
}

// CreatePlaylistBackdoor exported
func (s *Session) CreatePlaylistBackdoor(userID uint64, name string, wordSet []Word) (*Playlist, error) {

	id, err := s.NewPlaylistID()
	if err != nil {
		return nil, ErrorDatabase
	}

	p := &Playlist{
		ID:      id,
		UserID:  userID,
		Name:    name,
		WordSet: wordSet,
		Public:  true,
	}

	_, err = s.mongoDB.Collection(colPlaylists).InsertOne(*s.ctx, p)
	if err != nil {
		logger.Error("[MONGO] Failed to insert playlist: %s", err.Error())
		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}
		return nil, ErrorDatabase
	}

	return p, nil
}

// UpdatePlaylist exported
func (s *Session) UpdatePlaylist(id uint64, u UpdateFields) (*Playlist, error) {

	filter := bson.M{
		"_id":          id,
		"deletionTime": bson.M{"$exists": false},
	}

	opts := options.FindOneAndUpdate().SetUpsert(true)

	fields := bson.M{}

	if u.Has("Name") {
		fields["name"] = u.Get("Name")
	}
	if u.Has("WordSet") {
		fields["wordSet"] = u.Get("WordSet")
	}
	if u.Has("TotalFCAttempts") {
		fields["totalFCAttempts"] = u.Get("TotalFCAttempts")
	}
	if u.Has("TotalMCAttempts") {
		fields["totalMCAttempts"] = u.Get("TotalMCAttempts")
	}
	if u.Has("TotalWFAttempts") {
		fields["totalWFAttempts"] = u.Get("TotalWFAttempts")
	}
	if u.Has("AvgFCAccuracy") {
		fields["avgFCAccuracy"] = u.Get("AvgFCAccuracy")
	}
	if u.Has("AvgMCAccuracy") {
		fields["avgMCAccuracy"] = u.Get("AvgMCAccuracy")
	}
	if u.Has("BestWFCompletionTime") {
		fields["bestWFCompletionTime"] = u.Get("BestWFCompletionTime")
	}
	if u.Has("WordAccuracyScore") {
		fields["wordAccuracyScore"] = u.Get("WordAccuracyScore")
	}

	change := bson.M{"$set": fields}

	p := &Playlist{}
	err := s.mongoDB.Collection(colPlaylists).FindOneAndUpdate(*s.ctx, filter, change, opts).Decode(&u)

	if err != nil {
		logger.Error("[MONGO] Failed to update playlist %d: %s", id, err.Error())
		if err == mongo.ErrNilDocument {
			return nil, ErrorNotFound
		}

		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}

		return nil, ErrorDatabase
	}

	return p, nil
}

// DeletePlaylist exported
func (s *Session) DeletePlaylist(id uint64) error {
	cond := bson.M{"_id": id}
	_, err := s.mongoDB.Collection(colPlaylists).DeleteOne(*s.ctx, cond)
	if err != nil {
		logger.Error("[MONGO] Failed to delete playlist %d: %s", id, err.Error())
		if err == mongo.ErrNoDocuments {
			return ErrorNotFound
		}
		return ErrorDatabase
	}
	return nil
}
