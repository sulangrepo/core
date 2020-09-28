package mongodb

import (
	"fmt"
	"math/rand"
	"time"

	"github.com/sulangrepo/core/backend/internal/logger"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

var randomizer *rand.Rand

const (
	userEmailNonceSize = 20
	userEmailNonceTTL  = 3 * time.Minute
)

type (
	Nonce struct {
		ID             string    `bson:"_id"`
		Value          string    `bson:"value"`
		ExpirationTime time.Time `bson:"expirationTime"`
	}
)

func init() {
	randomizer = rand.New(rand.NewSource(time.Now().Unix()))
}

func makeRandomAlphaString(size int) string {
	buf := make([]byte, size, size)

	for i := 0; i < size; i++ {
		buf[i] = byte(randomizer.Intn(26) + 65)
	}

	return string(buf)
}

func (s *Session) saveNonce(id string, value string, ttl time.Duration) error {

	filter := bson.M{"_id": id}

	opts := options.FindOneAndReplace().SetUpsert(true)

	doc := Nonce{
		ID:             id,
		Value:          value,
		ExpirationTime: time.Now().Add(ttl),
	}

	sr := s.mongoDB.Collection(colNonces).FindOneAndReplace(*s.ctx, filter, doc, opts)
	if sr != nil {
		// ErrNoDocuments means that the filter did not match any documents in the collection
		// This is upsert, so it ignores that.
		if sr.Err() == mongo.ErrNoDocuments {
			return nil
		}
		logger.Error("Failed to save nonce for %s: %s", id, sr.Err().Error())
		return ErrorDatabase
	}

	return nil
}

func (s *Session) matchNonce(id string, value string) (bool, error) {
	n := &Nonce{}
	cond := bson.M{"_id": id}
	sr := s.mongoDB.Collection(colNonces).FindOne(*s.ctx, cond).Decode(n)

	if sr == mongo.ErrNoDocuments {
		return false, nil
	}

	if sr != nil {
		logger.Error("Failed to find nonce for %s: %s", id, sr.Error())
		return false, ErrorDatabase
	}
	if n.Value != value {
		return false, nil
	}

	_, err := s.mongoDB.Collection(colNonces).DeleteOne(*s.ctx, cond)
	if err != nil {
		logger.Warn("Failed to remove nonce for %s: %s", id, err.Error())
	}

	return true, nil
}

func makeUserEmailNonceID(u *User) string {
	return fmt.Sprintf("e|%d|%s", u.ID, u.Email)
}

func (s *Session) MakeUserEmailNonce(u *User) (string, error) {
	id := makeUserEmailNonceID(u)
	value := makeRandomAlphaString(userEmailNonceSize)

	if err := s.saveNonce(id, value, userEmailNonceTTL); err != nil {
		return "", err
	}

	return value, nil
}

func (s *Session) MatchUserEmailNonce(u *User, value string) (bool, error) {
	id := makeUserEmailNonceID(u)
	return s.matchNonce(id, value)
}
