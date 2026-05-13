import type { ProjectFile } from '@/types';

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export interface GenerateResponse {
  name: string;
  files: ProjectFile[];
}

/**
 * Sends a prompt to the Go backend which calls Gemini and returns
 * a full Go + Next.js project file structure.
 */
export async function generateAppStructure(
  prompt: string
): Promise<GenerateResponse> {
  const res = await fetch(`${BACKEND_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Backend error ${res.status}: ${body}`);
  }

  return res.json() as Promise<GenerateResponse>;
}
