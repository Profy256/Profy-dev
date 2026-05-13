package services

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

const geminiEndpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

// ── Gemini Request / Response types ──────────────────────────────────────────

type geminiRequest struct {
	SystemInstruction *systemInstruction `json:"system_instruction,omitempty"`
	Contents          []content          `json:"contents"`
	GenerationConfig  *generationConfig  `json:"generationConfig,omitempty"`
}

type systemInstruction struct {
	Parts []part `json:"parts"`
}

type content struct {
	Role  string `json:"role,omitempty"`
	Parts []part `json:"parts"`
}

type part struct {
	Text string `json:"text"`
}

type generationConfig struct {
	ResponseMIMEType string `json:"responseMimeType"`
}

type geminiResponse struct {
	Candidates []struct {
		Content content `json:"content"`
	} `json:"candidates"`
}

// ── Public types (returned to the handler) ───────────────────────────────────

// ProjectStructure is the AI-generated app scaffold.
type ProjectStructure struct {
	Name  string        `json:"name"`
	Files []ProjectFile `json:"files"`
}

// ProjectFile represents a single file or folder in the generated structure.
type ProjectFile struct {
	Name    string `json:"name"`
	Path    string `json:"path"`
	Type    string `json:"type"`
	Content string `json:"content,omitempty"`
}

// ── Service ──────────────────────────────────────────────────────────────────

// GenerateAppStructure calls Gemini and returns a Go/Next.js project scaffold.
func GenerateAppStructure(prompt string) (*ProjectStructure, error) {
	apiKey := os.Getenv("GEMINI_API_KEY")
	if apiKey == "" {
		return nil, fmt.Errorf("GEMINI_API_KEY is not set")
	}

	userPrompt := fmt.Sprintf(`Act as a high-end web architect. Create a file structure for a full-stack app with a Go/Gin backend and a Next.js (App Router) frontend based on this prompt: "%s".

For each file, provide a small snippet of functional code as the "content" field.
- Implement a Gin REST API in backend/main.go.
- Use the Next.js App Router structure (e.g., app/page.tsx, app/layout.tsx).

Return ONLY a clean JSON object matching this schema — no prose, no markdown:
{
  "name": "Project Name",
  "files": [
    { "name": "page.tsx", "path": "app/page.tsx", "type": "file", "content": "..." },
    { "name": "main.go",  "path": "backend/main.go", "type": "file", "content": "..." }
  ]
}`, prompt)

	body, err := json.Marshal(geminiRequest{
		SystemInstruction: &systemInstruction{
			Parts: []part{{Text: "You are an elite software architect specialised in Go/Gin and Next.js. Your response must be valid JSON only. No prose, no markdown fences."}},
		},
		Contents: []content{
			{Role: "user", Parts: []part{{Text: userPrompt}}},
		},
		GenerationConfig: &generationConfig{
			ResponseMIMEType: "application/json",
		},
	})
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}

	url := fmt.Sprintf("%s?key=%s", geminiEndpoint, apiKey)
	resp, err := http.Post(url, "application/json", bytes.NewReader(body)) //nolint:noctx
	if err != nil {
		return nil, fmt.Errorf("gemini request failed: %w", err)
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read gemini response: %w", err)
	}

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("gemini API error %d: %s", resp.StatusCode, string(respBody))
	}

	var geminiResp geminiResponse
	if err := json.Unmarshal(respBody, &geminiResp); err != nil {
		return nil, fmt.Errorf("failed to parse gemini response: %w", err)
	}

	if len(geminiResp.Candidates) == 0 || len(geminiResp.Candidates[0].Content.Parts) == 0 {
		return nil, fmt.Errorf("gemini returned no candidates")
	}

	text := geminiResp.Candidates[0].Content.Parts[0].Text

	var structure ProjectStructure
	if err := json.Unmarshal([]byte(text), &structure); err != nil {
		return nil, fmt.Errorf("failed to parse project structure: %w", err)
	}

	return &structure, nil
}
