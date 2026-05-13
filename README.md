<div align="center">
  <br />
  <h1>⚡ Profy</h1>
  <p><strong>AI-powered full-stack app generator — describe an idea, get a complete Go + Next.js project instantly.</strong></p>
  <br />

  ![Go](https://img.shields.io/badge/Go-1.22-00ADD8?logo=go&logoColor=white&style=flat-square)
  ![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js&logoColor=white&style=flat-square)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white&style=flat-square)
  ![Gemini](https://img.shields.io/badge/Gemini_AI-API-4285F4?logo=google&logoColor=white&style=flat-square)
  ![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square)

  <br />
</div>

---

## 🧠 What Is Profy?

**Profy** is a browser-based AI coding assistant inspired by [Lovable.dev](https://lovable.dev). Type a prompt, and Profy uses **Google Gemini** (via a Go backend) to generate a complete, production-oriented file structure with real code — for a **Go/Gin REST API** and a **Next.js (App Router) frontend** — rendered live in your browser.

**Architecture:**
```
User Prompt → Next.js UI → Go/Gin Backend → Gemini API → Generated Project
```

---

## ✨ Features

- 🤖 **AI Scaffolding** — Generates a Go + Next.js project from a single sentence
- 🗂️ **Live File Explorer** — Browse all generated files in the sidebar
- ✏️ **In-Browser Code Editor** — Edit any file with syntax highlighting (TS, TSX, Go)
- 👁️ **Split / Code / Preview Modes** — Flexible workspace layout
- 📡 **Neural Log Panel** — Real-time AI synthesis status feed
- 🎨 **Dark Brutalist UI** — Premium dark-mode design with Framer Motion animations
- 🔒 **API Key stays server-side** — Gemini key never exposed to the browser

---

## 🏗️ Architecture

```
profy-dev/
├── backend/               # Go / Gin REST API
│   ├── handlers/
│   │   └── generate.go    # POST /api/generate, GET /api/health
│   ├── services/
│   │   └── gemini.go      # Gemini REST API client
│   ├── main.go            # Server entry point (CORS, routes)
│   ├── go.mod
│   └── .env.example
│
└── frontend/              # Next.js 15 (App Router)
    ├── app/
    │   ├── layout.tsx     # Root layout + metadata
    │   ├── page.tsx       # Main Profy UI (client component)
    │   └── globals.css    # Tailwind + custom design tokens
    ├── components/
    │   ├── CommandBar.tsx  # AI prompt input
    │   ├── CodeEditor.tsx  # Syntax-highlighted editor
    │   └── GlassCard.tsx   # Reusable glass UI card
    ├── services/
    │   └── api.ts          # Calls Go backend
    ├── types/
    │   └── index.ts        # Shared TypeScript interfaces
    ├── lib/
    │   └── utils.ts        # cn() helper
    └── .env.example
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| [Go](https://go.dev/dl/) | 1.22+ |
| [Node.js](https://nodejs.org/) | 18+ |
| [Gemini API Key](https://aistudio.google.com/app/apikey) | — |

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/profy-dev.git
cd profy-dev
```

---

### 2. Set up the Go backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
GEMINI_API_KEY="your_gemini_api_key_here"
PORT=8080
FRONTEND_URL="http://localhost:3000"
```

Install dependencies and run:

```bash
go mod tidy
go run main.go
```

The API will be live at **http://localhost:8080**

---

### 3. Set up the Next.js frontend

```bash
cd frontend
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL="http://localhost:8080"
```

Install dependencies and run:

```bash
npm install
npm run dev
```

The app will be live at **http://localhost:3000**

---

## 🔌 API Reference

### `GET /api/health`
Returns server liveness status.

```json
{ "status": "ok" }
```

### `POST /api/generate`
Generates a Go + Next.js project structure from a prompt.

**Request:**
```json
{ "prompt": "a real-time chat app with user authentication" }
```

**Response:**
```json
{
  "name": "Real-Time Chat App",
  "files": [
    { "name": "main.go",   "path": "backend/main.go",   "type": "file", "content": "..." },
    { "name": "page.tsx",  "path": "app/page.tsx",       "type": "file", "content": "..." }
  ]
}
```

---

## 🛠️ Scripts

### Backend

| Command | Description |
|---------|-------------|
| `go run main.go` | Start the dev server |
| `go build -o profy-backend` | Build production binary |
| `go mod tidy` | Sync dependencies |

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js dev server on port 3000 |
| `npm run build` | Build for production |
| `npm run start` | Run the production build |
| `npm run lint` | Lint with ESLint |

---

## 🌍 Deployment

| Service | Target |
|---------|--------|
| **Render** | Go backend (`go build` → binary) |
| **Vercel** | Next.js frontend |

Set `NEXT_PUBLIC_API_URL` on Vercel to your Render backend URL.  
Set `GEMINI_API_KEY` and `FRONTEND_URL` on Render.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feat/amazing-feature`
3. Commit your changes: `git commit -m 'feat: add amazing feature'`
4. Push to the branch: `git push origin feat/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.

---

<div align="center">
  <p>Built with ❤️ by <strong>Profy</strong></p>
</div>
