import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateAppStructure(prompt: string) {
  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Act as a high-end web architect. Create a basic file structure for a full-stack app with a Go/Gin backend and a Next.js (App Router) frontend based on this prompt: "${prompt}". 
    For each file, provide a small snippet of functional code as the "content" field. 
    Implement a basic Gin server in backend/main.go. 
    Use the Next.js App Router structure (e.g., app/page.tsx).
    Return the result as a clean JSON object following this schema:
    {
      "name": "Project Name",
      "files": [
        { "name": "page.tsx", "path": "app/page.tsx", "type": "file", "content": "import React from 'react';\n..." },
        { "name": "main.go", "path": "backend/main.go", "type": "file", "content": "package main\nimport \"github.com/gin-gonic/gin\"\n..." }
      ]
    }`,
    config: {
      responseMimeType: "application/json",
      systemInstruction: "You are an elite software architect specialized in Go/Gin and Next.js. Your response must be valid JSON only. No prose."
    }
  });

  try {
    return JSON.parse(result.text || "{}");
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return null;
  }
}
