// Generic authentication token generator/parser.
package authtoken

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"regexp"
	"strconv"
	"time"
)

var (
	versionTagV1      = "v1"
	currentVersionTag = versionTagV1
	reTokenPattern, _ = regexp.Compile(`^(v\d+)\.([\w\-=]+)\.(\d+)\.([a-fA-F\d]+)$`)

	// Error codes
	ErrorTokenFormat  = errors.New("[AuthToken] invalid token format")
	ErrorTokenPayload = errors.New("[AuthToken] invalid token payload")
)

// TokenFields exported
type TokenFields struct {
	VersionTag string
	Payload    string
	Timestamp  int64
	Signature  string
}

// Handler exported
type Handler struct {
	key string
}

// NewHandler exported
func NewHandler(key string) *Handler {
	return &Handler{key: key}
}

// Generate - generate token based on payload
func (h *Handler) Generate(payload string) string {
	ts := time.Now().Unix()
	sig := h.getSignature(currentVersionTag, payload, ts)
	encodedPayload := base64.URLEncoding.EncodeToString([]byte(payload))
	return currentVersionTag + "." + encodedPayload + "." + strconv.FormatInt(ts, 10) + "." + sig
}

// Parse - parse the token and returns token output
func (h *Handler) Parse(token string) (*TokenFields, error) {
	var err error
	output := &TokenFields{}

	matches := reTokenPattern.FindStringSubmatch(token)
	if len(matches) != 5 {
		return nil, ErrorTokenFormat
	}

	output.VersionTag = matches[1]

	data, err := base64.URLEncoding.DecodeString(matches[2])
	if err != nil {
		return nil, ErrorTokenPayload
	}
	output.Payload = string(data)

	output.Timestamp, err = strconv.ParseInt(matches[3], 10, 64)
	if err != nil {
		return nil, ErrorTokenFormat
	}

	output.Signature = matches[4]
	return output, err
}

// ParseAndValidate exported
func (h *Handler) ParseAndValidate(token string) (*TokenFields, error) {
	output, err := h.Parse(token)
	if err != nil {
		return nil, err
	}

	if h.getSignature(output.VersionTag, output.Payload, output.Timestamp) != output.Signature {
		return nil, ErrorTokenFormat
	}

	return output, nil
}

func (h *Handler) getSignature(versionTag string, payload string, timestamp int64) string {
	hmacHash := hmac.New(sha256.New224, []byte(h.key))
	message := versionTag + "|" + payload + "|" + strconv.FormatInt(timestamp, 10)
	hmacHash.Write([]byte(message))
	hexDigest := hex.EncodeToString(hmacHash.Sum(nil))
	return hexDigest
}
