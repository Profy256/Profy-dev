# Profy Backend (Go/Gin)

This is the backend service for Profy, an AI-powered full-stack app generator.

## 🛠️ Stack
- **Language:** Go 1.22
- **Framework:** Gin Gonic
- **AI Engine:** Google Gemini API
- **Middleware:** CORS (configured for Next.js frontend)

## 🚀 Setup

1. **Install Go:** [Download here](https://go.dev/dl/)
2. **Environment:**
   ```bash
   cp .env.example .env
   ```
   Add your `GEMINI_API_KEY`.
3. **Run:**
   ```bash
   go mod tidy
   go run main.go
   ```

## 🔌 API Endpoints
- `GET /api/health` - Check if the server is alive.
- `POST /api/generate` - Generate a project from a prompt.
  - Body: `{ "prompt": "string" }`
