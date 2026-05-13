export interface ProjectState {
  id: string;
  name: string;
  description: string;
  status: 'idle' | 'building' | 'ready' | 'error';
  lastPrompt?: string;
  backend?: 'node' | 'go';
  frontend?: 'react' | 'nextjs';
  files: ProjectFile[];
  logs: LogEntry[];
}

export interface ProjectFile {
  name: string;
  path: string;
  type: 'file' | 'folder';
  content?: string;
  children?: ProjectFile[];
}

export interface LogEntry {
  id: string;
  timestamp: number;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'ai';
}
