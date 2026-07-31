package utils

import (
	"errors"
	"os"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

var (
	accessSecret  = []byte(getEnv("JWT_ACCESS_SECRET", "supersecretaccess"))
	refreshSecret = []byte(getEnv("JWT_REFRESH_SECRET", "supersecretrefresh"))
)

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}

// GenerateTokens creates both access and refresh tokens for a given user ID
func GenerateTokens(userID uint) (string, string, error) {
	// Access Token (15 mins)
	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": userID,
		"exp": time.Now().Add(15 * time.Minute).Unix(),
	})
	accessString, err := accessToken.SignedString(accessSecret)
	if err != nil {
		return "", "", err
	}

	// Refresh Token (7 days)
	refreshToken := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": userID,
		"exp": time.Now().Add(7 * 24 * time.Hour).Unix(),
	})
	refreshString, err := refreshToken.SignedString(refreshSecret)
	if err != nil {
		return "", "", err
	}

	return accessString, refreshString, nil
}

// ValidateAccessToken parses and validates an access token, returning the claims
func ValidateAccessToken(tokenStr string) (jwt.MapClaims, error) {
	return validateToken(tokenStr, accessSecret)
}

// ValidateRefreshToken parses and validates a refresh token, returning the claims
func ValidateRefreshToken(tokenStr string) (jwt.MapClaims, error) {
	return validateToken(tokenStr, refreshSecret)
}

func validateToken(tokenStr string, secret []byte) (jwt.MapClaims, error) {
	token, err := jwt.Parse(tokenStr, func(token *jwt.Token) (interface{}, error) {
		// Ensure token algorithm is what we expect
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return secret, nil
	})

	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok || !token.Valid {
		return nil, errors.New("invalid token")
	}

	return claims, nil
}
