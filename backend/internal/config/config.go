package config

import (
	"crypto/tls"
	"fmt"
	"log"
	"net"
	"net/url"
	"os"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
	"github.com/redis/go-redis/v9"
)

type Config struct {
	AppPort            string
	IsProduction       bool
	AllowedOrigins     []string
	GoogleClientID     string
	GoogleClientSecret string
	GoogleRedirectURL  string
	DatabaseURL        string
	RedisURL           string
	RedisAddr          string
	RedisUsername      string
	RedisPassword      string
	RedisTLS           *bool
	GeminiApiKey       string
}

func Load() *Config {
	_ = godotenv.Load()

	rawOrigins := getEnv("CORS_ALLOWED_ORIGINS", "http://localhost:3000")
	var origins []string
	for _, o := range strings.Split(rawOrigins, ",") {
		if trimmed := strings.TrimSpace(o); trimmed != "" {
			origins = append(origins, trimmed)
		}
	}

	return &Config{
		AppPort:            getEnv("PORT", getEnv("APP_PORT", "8080")),
		IsProduction:       getEnv("APP_ENV", "development") == "production",
		AllowedOrigins:     origins,
		GoogleClientID:     mustGetEnv("GOOGLE_CLIENT_ID"),
		GoogleClientSecret: mustGetEnv("GOOGLE_CLIENT_SECRET"),
		GoogleRedirectURL:  mustGetEnv("GOOGLE_REDIRECT_URL"),
		DatabaseURL:        mustGetEnv("DATABASE_URL"),
		RedisURL:           resolveRedisURL(),
		RedisAddr:          getEnv("REDIS_ADDR", "localhost:6379"),
		RedisUsername:      getEnv("REDIS_USERNAME", ""),
		RedisPassword:      getEnv("REDIS_PASSWORD", ""),
		RedisTLS:           parseOptionalBool("REDIS_TLS"),
		GeminiApiKey:       mustGetEnv("GEMINI_API_KEY"),
	}
}

// RedisOptions membangun *redis.Options dari REDIS_URL / KV_URL / UPSTASH_REDIS_URL
// (termasuk rediss:// TLS milik Upstash Redis) atau fallback ke REDIS_ADDR.
func (c *Config) RedisOptions() (*redis.Options, error) {
	if rawURL := strings.TrimSpace(c.RedisURL); rawURL != "" {
		opt, err := redis.ParseURL(rawURL)
		if err != nil {
			return nil, fmt.Errorf("parse redis url: %w", err)
		}
		if opt.Username == "" && strings.TrimSpace(c.RedisUsername) != "" {
			opt.Username = strings.TrimSpace(c.RedisUsername)
		}
		if opt.Password == "" && c.RedisPassword != "" {
			opt.Password = c.RedisPassword
		}
		applyTLSConfig(opt, c.RedisTLS)
		return opt, nil
	}

	addr := strings.TrimSpace(c.RedisAddr)
	if addr == "" {
		addr = "localhost:6379"
	}

	opt := &redis.Options{
		Addr:     addr,
		Username: strings.TrimSpace(c.RedisUsername),
		Password: c.RedisPassword,
		DB:       0,
	}
	applyTLSConfig(opt, c.RedisTLS)
	return opt, nil
}

func resolveRedisURL() string {
	for _, key := range []string{"REDIS_URL", "KV_URL", "UPSTASH_REDIS_URL"} {
		if val := strings.TrimSpace(os.Getenv(key)); val != "" {
			return val
		}
	}
	if strings.TrimSpace(os.Getenv("REDIS_ADDR")) != "" {
		return ""
	}
	if u := deriveUpstashRedisURL(os.Getenv("UPSTASH_REDIS_REST_URL"), os.Getenv("UPSTASH_REDIS_REST_TOKEN")); u != "" {
		return u
	}
	if u := deriveUpstashRedisURL(os.Getenv("KV_REST_API_URL"), os.Getenv("KV_REST_API_TOKEN")); u != "" {
		return u
	}
	return ""
}

func deriveUpstashRedisURL(restURL, restToken string) string {
	restURL = strings.TrimSpace(restURL)
	restToken = strings.TrimSpace(restToken)
	if restURL == "" || restToken == "" {
		return ""
	}
	parsed, err := url.Parse(restURL)
	if err != nil {
		return ""
	}
	host := parsed.Hostname()
	if host == "" {
		return ""
	}
	u := &url.URL{
		Scheme: "rediss",
		User:   url.UserPassword("default", restToken),
		Host:   net.JoinHostPort(host, "6379"),
	}
	return u.String()
}

func applyTLSConfig(opt *redis.Options, tlsOverride *bool) {
	if tlsOverride != nil {
		if *tlsOverride {
			if opt.TLSConfig == nil {
				opt.TLSConfig = tlsConfigForAddr(opt.Addr)
			}
		} else {
			opt.TLSConfig = nil
		}
		return
	}

	if opt.TLSConfig == nil && isUpstashHost(opt.Addr) {
		opt.TLSConfig = tlsConfigForAddr(opt.Addr)
	}
}

func tlsConfigForAddr(addr string) *tls.Config {
	cfg := &tls.Config{
		MinVersion: tls.VersionTLS12,
	}
	if host := extractHost(addr); host != "" && net.ParseIP(host) == nil {
		cfg.ServerName = host
	}
	return cfg
}

func extractHost(addr string) string {
	if host, _, err := net.SplitHostPort(addr); err == nil {
		return host
	}
	return addr
}

func isUpstashHost(addr string) bool {
	host := strings.ToLower(strings.TrimSpace(extractHost(addr)))
	return host == "upstash.io" || strings.HasSuffix(host, ".upstash.io")
}

func parseOptionalBool(key string) *bool {
	raw, ok := os.LookupEnv(key)
	if !ok {
		return nil
	}
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return nil
	}
	val, err := strconv.ParseBool(trimmed)
	if err != nil {
		log.Fatalf("Fatal: invalid boolean value for %s: %q", key, raw)
	}
	return &val
}

func getEnv(key, fallback string) string {
	if val, ok := os.LookupEnv(key); ok && val != "" {
		return val
	}
	return fallback
}

func mustGetEnv(key string) string {
	val, ok := os.LookupEnv(key)
	if !ok || val == "" {
		log.Fatalf("Fatal: environment variable %s is required", key)
	}
	return val
}