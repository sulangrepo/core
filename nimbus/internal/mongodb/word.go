package mongodb

import (
	"fmt"
	"regexp"
	"strings"

	"github.com/sulangrepo/core/nimbus/internal/logger"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// Here's an example of a data model where we implement Mongo handlers which will eventually
// be used in the API handler (handle_words.go)

type (
	DefaultSet struct {
		Word       string `bson:"word" json:"word"`
		Alt        string `bson:"alt" json:"alt"`
		Definition string `bson:"definition" json:"definition"`
	}
	RomanjiLang struct {
		Word       string `bson:"word" json:"word"`
		Alt        string `bson:"alt" json:"alt"`
		Definition string `bson:"definition" json:"definition"`
		Romanji    string `bson:"rom" json:"rom"`
	}
	Word struct {
		ID             uint64      `bson:"_id,omitempty" json:"id"`
		EN             DefaultSet  `bson:"en" json:"en"`
		ES             DefaultSet  `bson:"es" json:"es"`
		KO             RomanjiLang `bson:"ko" json:"ko"`
		ZHT            RomanjiLang `bson:"zh_t" json:"zh_t"`
		ZHS            RomanjiLang `bson:"zh_s" json:"zh_s"`
		JA             RomanjiLang `bson:"ja" json:"ja"`
		Origin         string      `bson:"origin" json:"origin"`
		Category       string      `bson:"category" json:"category"`
		Classification string      `bson:"classification" json:"classification"`
		Image          string      `bson:"image" json:"image"`
		Favorites      uint64      `bson:"favorites" json:"favorites"`
		Premium        bool        `bson:"premium" json:"premium"`
	}
)

var (
	reSpecialChars = regexp.MustCompile(`[^a-zA-Z0-9]+`)
)

func (s *Session) makeWordQuery(wordID uint64) *mongo.SingleResult {
	cond := bson.M{"_id": wordID}
	return s.mongoDB.Collection(colWords).FindOne(*s.ctx, cond)
}

// CreateWord exported
func (s *Session) CreateWord(english, hiragana, definitionEnglish, definitionJapanese string) (*Word, error) {
	id, err := s.NewWordID()
	if err != nil {
		return nil, ErrorDatabase
	}
	word := &Word{
		ID: id,
		EN: DefaultSet{Word: english, Definition: definitionEnglish},
		JA: RomanjiLang{Word: hiragana, Definition: definitionJapanese},
	}

	_, err = s.mongoDB.Collection(colWords).InsertOne(*s.ctx, word)
	if err != nil {
		logger.Error("[MONGO] Failed to insert a word: %d, %s", word.ID, err.Error())
		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}
		return nil, err
	}

	return word, nil
}

// CreateWordBackdoor exported
func (s *Session) CreateWordBackdoor(word Word) (*Word, error) {
	id, err := s.NewWordID()
	if err != nil {
		return nil, err
	}
	fmtword := &Word{
		ID:             id,
		EN:             word.EN,
		JA:             word.JA,
		KO:             word.KO,
		ES:             word.ES,
		ZHS:            word.ZHS,
		ZHT:            word.ZHT,
		Origin:         word.Origin,
		Category:       word.Category,
		Classification: word.Classification,
		Premium:        word.Premium,
		Image:          word.Image,
	}

	_, err = s.mongoDB.Collection(colWords).InsertOne(*s.ctx, word)
	if err != nil {
		logger.Error("[MONGO] Failed to insert a word: %d, %s", word.ID, err.Error())
		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}

		return nil, err
	}

	return fmtword, nil
}

// FindWord exported
func (s *Session) FindWord(wordID uint64) (*Word, error) {
	word := &Word{}
	cond := bson.M{"_id": wordID}

	err := s.mongoDB.Collection(colWords).FindOne(*s.ctx, cond).Decode(&word)
	if err != nil {
		logger.Error("[MONGO] Failed to look up a word: %d", wordID)
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}
		return nil, err
	}
	return word, nil
}

func (s *Session) FindWordByEnglishName(name string) (*Word, error) {
	word := &Word{}
	cond := bson.M{"en.word": name}

	err := s.mongoDB.Collection(colWords).FindOne(*s.ctx, cond).Decode(&word)
	if err != nil {
		logger.Error("[MONGO] Failed to look up a word: %s", name)
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}
		return nil, err
	}
	return word, nil
}

// FindWordsWithFilters is used for filtering words on a certain type (currently unused)
func (s *Session) FindWordsWithFilters(category, classification, coverage string) ([]Word, error) {
	var wordSet []Word
	var word Word
	var cond bson.M
	if classification != "" {
		cond = bson.M{"classification": classification}
	}

	if category != "" {
		cond = bson.M{"category": category}
	}

	if coverage != "" {
		cond = bson.M{"coverage": coverage}
	}

	opts := options.Find()
	opts.SetSort(map[string]int{"premium": 1})

	cursor, err := s.mongoDB.Collection(colWords).Find(*s.ctx, cond, opts)
	if err != nil {
		logger.Error("[MONGO] Failed to find words: %s", err.Error())
		return nil, err
	}

	for cursor.Next(*s.ctx) {
		if err = cursor.Decode(&word); err != nil {
			logger.Error("[MONGO] Failed to decode word: %s", err.Error())
		}
		wordSet = append(wordSet, word)
	}

	// Need this to properly return an empty slice.
	if wordSet == nil {
		return []Word{}, nil
	}

	return wordSet, nil
}

// FindWordsWithKeywordSearch filters the wordset based on a keyword set
func (s *Session) FindWordsWithKeywordSearch(langset []string, keywords string) ([]Word, error) {
	var wordSet []Word
	var word Word
	query := bson.M{}
	opts := options.Find()

	// remove all special characters from input
	processedKWSet := reSpecialChars.ReplaceAllString(keywords, " ")
	// split keywords by space
	kwArr := strings.Split(processedKWSet, " ")
	var qs []bson.M
	for k := range kwArr {
		for _, l := range langset {
			if kwArr[k] != "" {
				wkey := fmt.Sprintf("%s.word", l)
				byWord := bson.M{
					wkey: primitive.Regex{Pattern: kwArr[k], Options: "i"},
				}
				altKey := fmt.Sprintf("%s.alt", l)
				byAlt := bson.M{
					altKey: primitive.Regex{Pattern: kwArr[k], Options: "i"},
				}
				qs = append(qs, byWord, byAlt)

				// langs w/romaji
				if l != "en" && l != "es" {
					romKey := fmt.Sprintf("%s.rom", l)
					byRom := bson.M{
						romKey: primitive.Regex{Pattern: kwArr[k], Options: "i"},
					}
					qs = append(qs, byRom)
				}
			}
		}
	}

	// set $or operator for match on keyword against multiple cases
	query["$or"] = qs

	cursor, err := s.mongoDB.Collection(colWords).Find(*s.ctx, query, opts)
	if err != nil {
		logger.Error("[MONGO] Failed to find words: %s", err.Error())
		return nil, err
	}

	for cursor.Next(*s.ctx) {
		if err = cursor.Decode(&word); err != nil {
			logger.Error("[MONGO] Failed to decode word: %s", err.Error())
		}
		wordSet = append(wordSet, word)
	}

	// Need this to properly return an empty slice.
	if wordSet == nil {
		return []Word{}, nil
	}

	return wordSet, nil
}

// UpdateWord exported
func (s *Session) UpdateWord(id uint64, u UpdateFields) (*Word, error) {

	fields := bson.M{}

	if u.Has("Category") {
		fields["category"] = u.Get("Category")
	}
	if u.Has("Popularity") {
		fields["popularity"] = u.Get("Popularity")
	}
	if u.Has("Coverage") {
		fields["coverage"] = u.Get("Coverage")
	}
	if u.Has("Classification") {
		fields["classification"] = u.Get("Classification")
	}
	if u.Has("Image") {
		fields["image"] = u.Get("Image")
	}
	if u.Has("Favorites") {
		fields["favorites"] = u.Get("Favorites")
	}
	// Japanese
	if u.Has("JA.Word") {
		fields["ja.word"] = u.Get("JA.Word")
	}
	if u.Has("JA.Definition") {
		fields["ja.definition"] = u.Get("JA.Definition")
	}
	if u.Has("JA.Romaji") {
		fields["ja.rom"] = u.Get("JA.Romaji")
	}
	// Chinese (simplified)
	if u.Has("ZHS.Word") {
		fields["zh_s.word"] = u.Get("ZHS.Word")
	}
	if u.Has("ZHS.Definition") {
		fields["zh_s.definition"] = u.Get("ZHS.Definition")
	}
	if u.Has("ZHS.Romaji") {
		fields["zh_s.rom"] = u.Get("ZHS.Romaji")
	}

	// Chinese (traditional)
	if u.Has("ZHT.Word") {
		fields["zh_t.word"] = u.Get("ZHT.Word")
	}
	if u.Has("ZHT.Definition") {
		fields["zh_t.definition"] = u.Get("ZHT.Definition")
	}
	if u.Has("ZHT.Romaji") {
		fields["zh_t.rom"] = u.Get("ZHT.Romaji")
	}

	opts := options.FindOneAndUpdate().SetUpsert(true)
	change := bson.M{"$set": fields}
	filter := bson.M{"_id": id}

	w := &Word{}

	if len(fields) == 0 {
		return w, nil
	}

	err := s.mongoDB.Collection(colWords).FindOneAndUpdate(*s.ctx, filter, change, opts).Decode(&w)
	if err != nil {
		logger.Error("[MONGO] Failed to update word %d: %s", id, err.Error())
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}
		return nil, err
	}
	return w, nil
}

// DeleteWord exported
func (s *Session) DeleteWord(wordID uint64) error {
	cond := bson.M{"_id": wordID}
	_, err := s.mongoDB.Collection(colWords).DeleteOne(*s.ctx, cond)
	if err != nil {
		logger.Error("[MONGO] Failed to delete word %d: %s", wordID, err.Error())
		if err == mongo.ErrNoDocuments {
			return ErrorNotFound
		}
		return err
	}
	return nil
}

func (s *Session) DropWordCollection() error {
	err := s.mongoDB.Collection(colWords).Drop(*s.ctx)
	if err != nil {
		logger.Error("[MONGO] Failed to drop word collection: %s", err.Error())
		return err
	}
	return nil
}
