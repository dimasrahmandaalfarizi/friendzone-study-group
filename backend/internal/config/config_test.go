package config

import (
	"testing"
)

func setRequiredBaseEnv(t *testing.T) {
	t.Helper()
	t.Setenv("GOOGLE_CLIENT_ID", "client-id")
	t.Setenv("GOOGLE_CLIENT_SECRET", "client-secret")
	t.Setenv("GOOGLE_REDIRECT_URL", "http://localhost:8080/auth/google/callback")
	t.Setenv("DATABASE_URL", "postgres://user:pass@localhost:5432/db")
	t.Setenv("GEMINI_API_KEY", "gemini-key")

	// Clear Redis env vars so host environment doesn't leak into tests.
	for _, key := range []string{
		"REDIS_URL",
		"KV_URL",
		"UPSTASH_REDIS_URL",
		"UPSTASH_REDIS_REST_URL",
		"UPSTASH_REDIS_REST_TOKEN",
		"KV_REST_API_URL",
		"KV_REST_API_TOKEN",
		"REDIS_ADDR",
		"REDIS_USERNAME",
		"REDIS_PASSWORD",
		"REDIS_TLS",
	} {
		t.Setenv(key, "")
	}
}

func TestRedisOptionsFromUpstashRedisURL(t *testing.T) {
	setRequiredBaseEnv(t)
	t.Setenv("REDIS_URL", "rediss://default:secret-token@example-12345.upstash.io:6379")

	cfg := Load()
	opt, err := cfg.RedisOptions()
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	if opt.Addr != "example-12345.upstash.io:6379" {
		t.Fatalf("expected addr example-12345.upstash.io:6379, got %q", opt.Addr)
	}
	if opt.Username != "default" {
		t.Fatalf("expected username default, got %q", opt.Username)
	}
	if opt.Password != "secret-token" {
		t.Fatalf("expected password secret-token, got %q", opt.Password)
	}
	if opt.TLSConfig == nil {
		t.Fatal("expected TLSConfig to be configured for rediss://")
	}
}

func TestRedisOptionsFromKVURLFallback(t *testing.T) {
	setRequiredBaseEnv(t)
	t.Setenv("KV_URL", "rediss://default:kv-token@kv-example.upstash.io:6379")

	cfg := Load()
	opt, err := cfg.RedisOptions()
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	if opt.Addr != "kv-example.upstash.io:6379" {
		t.Fatalf("expected addr kv-example.upstash.io:6379, got %q", opt.Addr)
	}
	if opt.Password != "kv-token" {
		t.Fatalf("expected password kv-token, got %q", opt.Password)
	}
	if opt.TLSConfig == nil {
		t.Fatal("expected TLSConfig to be configured for KV_URL")
	}
}

func TestRedisOptionsFromUpstashRESTFallback(t *testing.T) {
	setRequiredBaseEnv(t)
	t.Setenv("KV_REST_API_URL", "https://rest-example.upstash.io")
	t.Setenv("KV_REST_API_TOKEN", "rest-token")

	cfg := Load()
	opt, err := cfg.RedisOptions()
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	if opt.Addr != "rest-example.upstash.io:6379" {
		t.Fatalf("expected addr rest-example.upstash.io:6379, got %q", opt.Addr)
	}
	if opt.Username != "default" || opt.Password != "rest-token" {
		t.Fatalf("unexpected credentials: username=%q password=%q", opt.Username, opt.Password)
	}
	if opt.TLSConfig == nil {
		t.Fatal("expected TLSConfig to be configured for derived Upstash URL")
	}
}

func TestRedisOptionsFromAddrLocalAndUpstashAutoTLS(t *testing.T) {
	t.Run("local default without TLS", func(t *testing.T) {
		setRequiredBaseEnv(t)
		cfg := Load()
		opt, err := cfg.RedisOptions()
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if opt.Addr != "localhost:6379" {
			t.Fatalf("expected localhost:6379, got %q", opt.Addr)
		}
		if opt.TLSConfig != nil {
			t.Fatal("expected nil TLSConfig for local Redis")
		}
	})

	t.Run("upstash addr auto-enables TLS", func(t *testing.T) {
		setRequiredBaseEnv(t)
		t.Setenv("REDIS_ADDR", "direct-leopard.upstash.io:6379")
		t.Setenv("REDIS_USERNAME", "default")
		t.Setenv("REDIS_PASSWORD", "pw")

		cfg := Load()
		opt, err := cfg.RedisOptions()
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if opt.TLSConfig == nil {
			t.Fatal("expected TLSConfig for *.upstash.io host")
		}
		if opt.TLSConfig.ServerName != "direct-leopard.upstash.io" {
			t.Fatalf("expected ServerName direct-leopard.upstash.io, got %q", opt.TLSConfig.ServerName)
		}
	})

	t.Run("explicit REDIS_TLS override", func(t *testing.T) {
		setRequiredBaseEnv(t)
		t.Setenv("REDIS_ADDR", "custom.redis.internal:6380")
		t.Setenv("REDIS_TLS", "true")

		cfg := Load()
		opt, err := cfg.RedisOptions()
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if opt.TLSConfig == nil {
			t.Fatal("expected TLSConfig when REDIS_TLS=true")
		}
	})
}

func TestRedisOptionsInvalidURL(t *testing.T) {
	cfg := &Config{
		RedisURL: "http://invalid-scheme:6379",
	}
	if _, err := cfg.RedisOptions(); err == nil {
		t.Fatal("expected error for unsupported redis URL scheme")
	}
}

func TestAppPortPrecedence(t *testing.T) {
	t.Run("prefers PORT over APP_PORT", func(t *testing.T) {
		setRequiredBaseEnv(t)
		t.Setenv("PORT", "3001")
		t.Setenv("APP_PORT", "8080")

		cfg := Load()
		if cfg.AppPort != "3001" {
			t.Fatalf("expected AppPort 3001, got %q", cfg.AppPort)
		}
	})

	t.Run("falls back to APP_PORT when PORT is empty", func(t *testing.T) {
		setRequiredBaseEnv(t)
		t.Setenv("PORT", "")
		t.Setenv("APP_PORT", "9090")

		cfg := Load()
		if cfg.AppPort != "9090" {
			t.Fatalf("expected AppPort 9090, got %q", cfg.AppPort)
		}
	})
}
