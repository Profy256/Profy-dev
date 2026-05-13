package main

import (
	"log"
	"os"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"github.com/profy/backend/handlers"
)

func main() {
	// Load .env file (ignored in production where env vars are set externally)
	godotenv.Load()

	r := gin.Default()

	// ── CORS ──────────────────────────────────────────────────────────────────
	frontendURL := os.Getenv("FRONTEND_URL")
	if frontendURL == "" {
		frontendURL = "http://localhost:3000"
	}

	corsConfig := cors.DefaultConfig()
	corsConfig.AllowOrigins = []string{frontendURL, "http://localhost:3000"}
	corsConfig.AllowHeaders = []string{"Origin", "Content-Type", "Authorization"}
	corsConfig.AllowMethods = []string{"GET", "POST", "OPTIONS"}
	r.Use(cors.New(corsConfig))

	// ── Routes ────────────────────────────────────────────────────────────────
	api := r.Group("/api")
	{
		api.GET("/health", handlers.Health)
		api.POST("/generate", handlers.Generate)
	}

	// ── Start Server ──────────────────────────────────────────────────────────
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("🚀 Profy backend running on http://localhost:%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
