package ses

import (
	"encoding/base64"
	"errors"
	"fmt"
	"strconv"
	"strings"

	"github.com/sulangrepo/core/backend/internal/logger"
)

type VerificationEntity struct {
	Prefix string
	Email  string
	ID     uint64
	Nonce  string
}

// IsEmail exported
func (e *VerificationEntity) IsEmail() bool {
	return (e.Prefix == "e")
}

// IsID exported
func (e *VerificationEntity) IsID() bool {
	return (e.Prefix == "i")
}

// ParseVerificationToken exported
func ParseVerificationToken(token string) (*VerificationEntity, error) {
	// add back padding '='s if necessary
	if m := len(token) % 4; m != 0 {
		token += strings.Repeat("=", 4-m)
	}
	raw, err := base64.URLEncoding.DecodeString(token)
	if err != nil {
		logger.Debug("Verification token Base64 decode fail: %s", token)
		return nil, errors.New("invalid token")
	}

	parts := strings.SplitN(string(raw), "|", 3)

	if len(parts) == 2 {
		return &VerificationEntity{Prefix: "e", Email: parts[0], Nonce: parts[1]}, nil
	}

	if len(parts) != 3 {
		return nil, errors.New("invalid token")
	}

	switch parts[0] {
	case "e":
		if parts[1] != "" {
			return &VerificationEntity{Prefix: "e", Email: parts[1], Nonce: parts[2]}, nil
		}
		return nil, errors.New("invalid token")
	case "i":
		if id, err := strconv.ParseUint(parts[1], 10, 64); err == nil {
			return &VerificationEntity{Prefix: "i", ID: id, Nonce: parts[2]}, nil
		}
		return nil, errors.New("invalid token")
	case "auth2F":
		if parts[1] != "" {
			return &VerificationEntity{Prefix: "auth2F", Email: parts[1], Nonce: parts[2]}, nil
		}
		return nil, errors.New("invalid token")
	default:
		logger.Debug("Verification token has bad prefix: %s", parts[0])
		return nil, errors.New("invalid token")
	}
}

// EncodeVerificationTokenForEmail exported
func EncodeVerificationTokenForEmail(email, nonce string) string {
	payload := fmt.Sprintf("e|%s|%s", email, nonce)
	return strings.TrimRight(base64.URLEncoding.EncodeToString([]byte(payload)), "=")
}
