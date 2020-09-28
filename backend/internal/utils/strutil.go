package utils

import (
	"errors"
	"net"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/sulangrepo/core/backend/internal/api_helper"
)

var (
	reSortFieldName     = regexp.MustCompile(`^[a-zA-Z0-9_]+$`)
	reWhiteSpaces       = regexp.MustCompile(`\s+`)
	reEmailAddr         = regexp.MustCompile(`^[a-z0-9._%+\-]+@([a-z0-9\-]+\.)+[a-z]{2,}$`)
	reIdentifier        = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9_\-]+[a-zA-Z0-9]$`)
	reWebsiteURL        = regexp.MustCompile(`^https?://(([\w\-]+\.)+[a-zA-Z0-9]+\.?)(:[0-9]+)?(/[\w\-\.,&+=%#?/]*)?$`)
	reDomainName        = regexp.MustCompile(`^([\w\-]+\.)+[a-zA-Z]{2,}\.?$`)
	reSecretKey         = regexp.MustCompile(`^[a-zA-Z0-9]{16,}`)
	reIgnoredPhoneChars = regexp.MustCompile(`[\s\-()]`)
	rePhoneNumber       = regexp.MustCompile(`^(\+)([0-9]{5,})$`)
	reEventType         = regexp.MustCompile(`^[a-zA-Z](?:[\-_]?[a-zA-Z0-9]+)*$`)
	reKeyName           = regexp.MustCompile(`^[a-zA-Z0-9]([a-zA-Z0-9\-_\:]*[a-zA-Z0-9])*$`)
	reVersionName       = regexp.MustCompile(`^[a-zA-Z0-9]([a-zA-Z0-9\-_\.]*[a-zA-Z0-9])*$`)
	reFilename          = regexp.MustCompile(`^[a-zA-Z0-9]([a-zA-Z0-9\-_\.]*[a-zA-Z0-9])*$`)
)

// NormalizeString exported
func NormalizeString(src string) string {
	const maxLength = 1024 // we should never need to store really long strings

	s := reWhiteSpaces.ReplaceAllString(strings.TrimSpace(src), " ")

	if utf8.RuneCountInString(s) > maxLength {
		return ""
	}
	return s
}

// NormalizeEmailAddr exported
func NormalizeEmailAddr(src string) string {
	dst := strings.ToLower(strings.TrimSpace(src))

	if reEmailAddr.MatchString(dst) {
		return dst
	}

	return ""
}

// NormalizeIdentifier exported
func NormalizeIdentifier(src string) string {
	return NormalizeIdentifierPreserveCase(strings.ToLower(src))
}

// NormalizeIdentifierPreserveCase exported
func NormalizeIdentifierPreserveCase(src string) string {
	dst := strings.TrimSpace(src)
	if reIdentifier.MatchString(dst) {
		return dst
	}

	return ""
}

// NormalizeTimezone exported
func NormalizeTimezone(src string) string {
	dst := NormalizeString(src)
	if dst == "" || dst == "Local" {
		return ""
	}

	_, err := time.LoadLocation(dst)
	if err == nil {
		return dst
	}

	return ""
}

// NormalizeWebsiteURL exported
func NormalizeWebsiteURL(src string) string {
	dst := strings.TrimSpace(src)

	parts := reWebsiteURL.FindStringSubmatch(dst)
	if len(parts) < 2 {
		return ""
	}

	host := parts[1]

	if ip := net.ParseIP(host); ip != nil {
		// Loopback or multicast addresses are not alllowed.
		if ip.IsGlobalUnicast() {
			return dst
		}

		return ""
	}

	if reDomainName.MatchString(host) {
		return dst
	}

	return ""
}

// NormalizeSecretKey exported
func NormalizeSecretKey(src string) string {
	dst := strings.TrimSpace(src)

	if reSecretKey.MatchString(dst) {
		return dst
	}

	return ""
}

// NormalizePhoneNumber exported
func NormalizePhoneNumber(src string) string {
	parts := rePhoneNumber.FindStringSubmatch(reIgnoredPhoneChars.ReplaceAllLiteralString(src, ""))
	if parts == nil {
		return ""
	}

	num := parts[2]

	switch num[0] {
	case '0':
		// Invalid country code.
		num = ""
	case '1':
		// N. American numbers are always +1 (xxx) yyy-zzzz
		if len(num) != 11 {
			num = ""
		}
	default:
		// TODO: more rigorous checks for other countries.
	}

	if num == "" {
		return ""
	}

	return "+" + num
}

// NormalizeEventType exported
func NormalizeEventType(src string) string {
	dst := strings.TrimSpace(src)

	if reEventType.MatchString(dst) {
		return dst
	}

	return ""
}

// ValidateKeyName exported
func ValidateKeyName(src string) bool {
	return reKeyName.MatchString(src)
}

// NormalizeFilename exported
func NormalizeFilename(src string) string {
	dst := strings.TrimSpace(src)
	if reFilename.MatchString(dst) {
		return dst
	}

	return ""
}

// NormalizeVersionName exported
func NormalizeVersionName(src string) string {
	return NormalizeVersionNamePreserveCase(strings.ToLower(src))
}

// NormalizeVersionNamePreserveCase exported
func NormalizeVersionNamePreserveCase(src string) string {
	dst := strings.TrimSpace(src)
	if reVersionName.MatchString(dst) {
		return dst
	}

	return ""
}

// ValidatePassword validates a password(minimal)
func ValidatePassword(pwd string) error {
	if len(pwd) < 8 {
		return errors.New(api_helper.ErrPasswordTooShort)
	}
	if reWhiteSpaces.MatchString(pwd) {
		return errors.New(api_helper.ErrPasswordHasSpaces)
	}
	if strings.ToLower(pwd) == "password" {
		return errors.New(api_helper.ErrPasswordTooWeak)
	}

	return nil
}
