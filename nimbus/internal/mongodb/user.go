package mongodb

import (
	"time"

	"github.com/sulangrepo/core/nimbus/internal/logger"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
	"golang.org/x/crypto/bcrypt"
)

type (
	// AudioPlays exported
	AudioPlays struct {
		AudioPlays uint64    `bson:"plays" json:"plays"`
		Timestamp  time.Time `bson:"timestamp" json:"timestamp"`
	}
	// User exported
	User struct {
		ID                     uint64     `bson:"_id,omitempty" json:"id"`
		StripeID               string     `bson:"stripeId,omitempty" json:"stripeId"`
		StripeSessionID        string     `bson:"stripeSessionId,omitempty" json:"stripeSessionId"`
		FBUserID               string     `bson:"fbUserId" json:"fbUserId"`
		FBAccessToken          string     `bson:"fbAccessToken" json:"fbAccessToken"`
		GoogleUserID           string     `bson:"googleUserId" json:"googleUserId"`
		Age                    uint64     `bson:"age" json:"age"`
		Country                uint64     `bson:"country" json:"country"`
		Email                  string     `bson:"email" json:"email"`
		EmailUnsubscribed      bool       `bson:"emailUnsubscribed" json:"emailUnsubscribed"`
		PasswordHash           string     `bson:"passwordHash" json:"-"`   // hidden from JSON (-)
		PasswordSerial         uint32     `bson:"passwordSerial" json:"-"` // hidden from JSON (-)
		StudiesVerified        bool       `bson:"studiesVerified" json:"studiesVerified"`
		Premium                bool       `bson:"premium" json:"premium"`
		Gender                 string     `bson:"gender" json:"gender"`
		Learning               []string   `bson:"learning" json:"learning"`
		Native                 string     `bson:"native" json:"native"`
		NativeUpdated          bool       `bson:"nativeUpdated" json:"nativeUpdated"`
		Name                   string     `bson:"name" json:"name"`
		Username               string     `bson:"username" json:"username"`
		S3ProfileImage         bool       `bson:"s3ProfileImage" json:"s3ProfileImage"`
		ProfileImage           string     `bson:"profileImage" json:"profileImage"`
		Suspended              bool       `bson:"suspended" json:"suspended"`
		WordFlipGamesRemaining uint64     `bson:"wordFlipGamesRemaining" json:"wordFlipGamesRemaining"`
		AudioPlays             AudioPlays `bson:"audioPlays" json:"audioPlays"`
	}
)

func (s *Session) makeUserQuery(userID uint64) *mongo.SingleResult {
	cond := bson.M{"_id": userID}
	return s.mongoDB.Collection(colUsers).FindOne(*s.ctx, cond)
}

// GenPasswordHash generates a hash from a password.
func GenPasswordHash(password string) (string, error) {
	passwordHash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}

	return string(passwordHash), nil
}

// ComparePasswordWithHash compares password with hash.
func ComparePasswordWithHash(passwordHash, password string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(passwordHash), []byte(password))
	return (err == nil)
}

// CheckPassword is a wrapper directly called from the API for checking a user password.
func (u *User) CheckPassword(password string) bool {
	return ComparePasswordWithHash(u.PasswordHash, password)
}

// CheckUsernameAvailibility checks the availability of a provided username.
func (s *Session) CheckUsernameAvailibility(username string) error {
	u := &User{}
	cond := bson.M{
		"username": bson.M{"$eq": username},
	}
	err := s.mongoDB.Collection(colUsers).FindOne(*s.ctx, cond).Decode(&u)
	if err != nil {
		logger.Error("[MONGO] Failed to check username availability: %s", err.Error())
		return nil
	}
	return ErrorDuplicateKey
}

// CheckEmailAvailability checks the availability of a provided email.
func (s *Session) CheckEmailAvailability(email string) error {
	u := &User{}
	cond := bson.M{
		"email": bson.M{"$eq": email},
	}
	err := s.mongoDB.Collection(colUsers).FindOne(*s.ctx, cond).Decode(&u)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil
		}
		return err
	}
	return ErrorDuplicateKey
}

// IsSuspended is a simple checker for user suspension (currently unused).
func (u *User) IsSuspended() bool {
	return u.Suspended
}

// GetUser handles user lookup by ID.
func (s *Session) GetUser(id uint64) (*User, error) {
	u := &User{}
	cond := bson.M{
		"_id":          id,
		"deletionTime": bson.M{"$exists": false},
	}

	err := s.mongoDB.Collection(colUsers).FindOne(*s.ctx, cond).Decode(&u)
	if err != nil {
		logger.Error("[MONGO] Failed to get user by ID: %s", err.Error())
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}
		return nil, err
	}
	return u, nil
}

// FindUserByEmail handles user lookup by email.
func (s *Session) FindUserByEmail(email string) (*User, error) {
	u := &User{}
	cond := bson.M{
		"email": email,
	}
	err := s.mongoDB.Collection(colUsers).FindOne(*s.ctx, cond).Decode(&u)
	if err != nil {
		logger.Error("[MONGO] Failed to get user by email: %s", err.Error())
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}
		return nil, err
	}

	return u, nil
}

// FindUsers is a mongo handle used internally
func (s *Session) FindUsers() ([]User, error) {
	var userSet []User
	var cond bson.M

	opts := options.Find()

	cursor, err := s.mongoDB.Collection(colUsers).Find(*s.ctx, cond, opts)
	if err != nil {
		logger.Error("[MONGO] Failed to find words: %s", err.Error())
		return nil, err
	}

	for cursor.Next(*s.ctx) {
		user := User{}
		if err = cursor.Decode(&user); err != nil {
			logger.Error("[MONGO] Failed to decode user: %s", err.Error())
		}
		userSet = append(userSet, user)
	}

	// Need this to properly return an empty slice.
	if userSet == nil {
		return []User{}, nil
	}

	return userSet, nil
}

// CreateUser handles initial user creation via standard password.
func (s *Session) CreateUser(email, password, name string) (*User, error) {

	id, err := s.NewUserID()
	if err != nil {
		logger.Error("[MONGO] Failed to create user: %s", err.Error())
		return nil, err
	}

	var passwordHash string
	if password == "" {
		// Empty hash means this is a stub account.
		passwordHash = ""
	} else {
		passwordHash, err = GenPasswordHash(password)
		if err != nil {
			logger.Error("[MONGO] Failed to create user: %s", err.Error())
			return nil, err
		}
	}

	u := &User{
		ID:                     id,
		Email:                  email,
		Name:                   name,
		PasswordHash:           passwordHash,
		PasswordSerial:         0,
		Suspended:              false,
		Learning:               []string{},
		WordFlipGamesRemaining: 1,
	}

	_, err = s.mongoDB.Collection(colUsers).InsertOne(*s.ctx, u)
	if err != nil {
		logger.Error("[MONGO] Failed to create user: %s", err.Error())
		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}

		return nil, ErrorDatabase
	}

	return u, nil
}

// CreateFacebookUser handles user creation via Facebook authentication.
func (s *Session) CreateFacebookUser(name, email, fbUserID, fbAccessToken, picture string) (*User, error) {

	id, err := s.NewUserID()
	if err != nil {
		logger.Error("[MONGO] Failed generate new user ID: %s", err.Error())
		return nil, ErrorDatabase
	}
	u := &User{
		ID:                     id,
		Name:                   name,
		Email:                  email,
		FBUserID:               fbUserID,
		FBAccessToken:          fbAccessToken,
		ProfileImage:           picture,
		PasswordSerial:         0,
		Suspended:              false,
		WordFlipGamesRemaining: 1,
	}
	_, err = s.mongoDB.Collection(colUsers).InsertOne(*s.ctx, u)
	if err != nil {
		logger.Error("[MONGO] Failed to create Facebook user: %s", err.Error())
		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}

		return nil, ErrorDatabase
	}

	return u, nil
}

// CreateGoogleUser handles user creation via Google authentication.
func (s *Session) CreateGoogleUser(name, email, googleID, picture string) (*User, error) {

	id, err := s.NewUserID()
	if err != nil {
		return nil, ErrorDatabase
	}
	u := &User{
		ID:                     id,
		Name:                   name,
		Email:                  email,
		GoogleUserID:           googleID,
		ProfileImage:           picture,
		PasswordSerial:         0,
		Suspended:              false,
		WordFlipGamesRemaining: 1,
	}
	_, err = s.mongoDB.Collection(colUsers).InsertOne(*s.ctx, u)
	if err != nil {
		logger.Error("[MONGO] Failed to create Google user: %s", err.Error())
		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}

		return nil, ErrorDatabase
	}

	return u, nil
}

// UpdateUser handles user attribute update requests.
func (s *Session) UpdateUser(id uint64, u UpdateFields) (*User, error) {
	filter := bson.M{
		"_id":          id,
		"deletionTime": bson.M{"$exists": false},
	}
	opts := options.FindOneAndUpdate()
	fields := bson.M{}

	if u.Has("Age") {
		fields["age"] = u.Get("Age")
	}
	if u.Has("Name") {
		fields["name"] = u.Get("Name")
	}
	if u.Has("Country") {
		fields["country"] = u.Get("Country")
	}
	if u.Has("Gender") {
		fields["gender"] = u.Get("Gender")
	}
	if u.Has("Learning") {
		fields["learning"] = u.Get("Learning")
	}
	if u.Has("Native") {
		fields["native"] = u.Get("Native")
		fields["nativeUpdated"] = true
	}
	if u.Has("StudiesVerified") {
		fields["studiesVerified"] = u.Get("StudiesVerified")
	}
	if u.Has("Username") {
		fields["username"] = u.Get("Username")
	}
	if u.Has("Suspended") {
		fields["suspended"] = u.Get("Suspended")
	}
	if u.Has("UserActions") {
		fields["userActions"] = u.Get("UserActions")
	}
	if u.Has("ProfileImage") {
		fields["profileImage"] = u.Get("ProfileImage")
	}
	if u.Has("S3ProfileImage") {
		fields["s3ProfileImage"] = u.Get("S3ProfileImage")
	}
	if u.Has("Premium") {
		fields["premium"] = u.Get("Premium")
	}
	if u.Has("StripeID") {
		fields["stripeId"] = u.Get("StripeID")
	}
	if u.Has("StripeSessionId") {
		fields["stripeSessionId"] = u.Get("StripeSessionId")
	}
	if u.Has("FBUserID") {
		fields["fbUserId"] = u.Get("FBUserID")
	}
	if u.Has("FBAccessToken") {
		fields["fbAccessToken"] = u.Get("FBAccessToken")
	}
	if u.Has("GoogleUserID") {
		fields["googleUserId"] = u.Get("GoogleUserID")
	}
	if u.Has("WordFlipGamesRemaining") {
		fields["wordFlipGamesRemaining"] = u.Get("WordFlipGamesRemaining")
	}
	if u.Has("AudioPlays") {
		fields["audioPlays.plays"] = u.Get("AudioPlays")
		fields["audioPlays.timestamp"] = time.Now()
	}
	if u.Has("EmailUnsubscribed") {
		fields["emailUnsubscribed"] = u.Get("EmailUnsubscribed")
	}

	change := bson.M{
		"$set": fields,
	}
	user := &User{}

	err := s.mongoDB.Collection(colUsers).FindOneAndUpdate(*s.ctx, filter, change, opts).Decode(&user)

	if err != nil {
		logger.Error("[MONGO] Failed to update password for user %d: %s", id, err.Error())
		if err == mongo.ErrNoDocuments {
			return nil, ErrorNotFound
		}

		if IsMongoDupKey(err) {
			return nil, ErrorDuplicateKey
		}

		return nil, ErrorDatabase
	}

	return user, nil
}

// UpdateUserPassword handles user password updates.
func (s *Session) UpdateUserPassword(id uint64, password string) (uint32, error) {

	filter := bson.M{
		"_id":          id,
		"deletionTime": bson.M{"$exists": false},
	}

	passwordHash, err := GenPasswordHash(password)
	if err != nil {
		return 0, ErrorGeneric
	}

	opts := options.FindOneAndUpdate().SetUpsert(true)

	change := bson.M{
		"$set": bson.M{
			"passwordHash": passwordHash},
		"$inc": bson.M{"passwordSerial": 1}}

	u := &User{}

	err = s.mongoDB.Collection(colUsers).FindOneAndUpdate(*s.ctx, filter, change, opts).Decode(&u)
	if err != nil {
		logger.Error("[MONGO] Failed to update password for user %d: %s", id, err.Error())
		if err == mongo.ErrNoDocuments {
			return 0, ErrorNotFound
		}

		return 0, err
	}

	return u.PasswordSerial, nil
}
