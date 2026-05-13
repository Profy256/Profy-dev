'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, Eye } from 'lucide-react';
import { CommandBar } from '@/components/CommandBar';
import { CodeEditor } from '@/components/CodeEditor';
import { generateAppStructure } from '@/services/api';
import { cn } from '@/lib/utils';
import type { ProjectState, LogEntry, ProjectFile } from '@/types';

export default function Home() {
  const [project, setProject] = useState<ProjectState | null>(null);
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [viewMode, setViewMode] = useState<'split' | 'code' | 'preview'>('split');
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [project?.logs]);

  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      message,
      type,
    };
    setProject((prev) =>
      prev ? { ...prev, logs: [newLog, ...prev.logs].slice(0, 50) } : null
    );
  };

  const handleExecute = async (prompt: string) => {
    setIsLoading(true);

    const initialProject: ProjectState = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'NEW PROJECT',
      description: prompt,
      status: 'building',
      lastPrompt: prompt,
      backend: 'go',
      frontend: 'nextjs',
      files: [],
      logs: [
        {
          id: '1',
          timestamp: Date.now(),
          message: 'SYSTEM INITIALISED — GO + NEXT.JS TARGET',
          type: 'ai',
        },
      ],
    };

    setProject(initialProject);
    setSelectedFile(null);

    try {
      addLog('SYNCING WITH NEURAL ENGINE...', 'ai');
      const structure = await generateAppStructure(prompt);

      if (structure) {
        addLog(`BLUEPRINT GENERATED: ${structure.name.toUpperCase()}`, 'success');
        setProject((prev) =>
          prev
            ? { ...prev, name: structure.name, files: structure.files, status: 'ready' }
            : null
        );
        const firstFile = structure.files.find((f: ProjectFile) => f.type === 'file');
        if (firstFile) setSelectedFile(firstFile);
      }
    } catch (error) {
      addLog('CRITICAL ERROR: SYNTHESIS FAILED.', 'error');
      setProject((prev) => (prev ? { ...prev, status: 'error' } : null));
    } finally {
      setIsLoading(false);
    }
  };

  const updateFileContent = (path: string, newContent: string) => {
    setProject((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        files: prev.files.map((f) =>
          f.path === path ? { ...f, content: newContent } : f
        ),
      };
    });
  };

  return (
    <div className="min-h-screen relative flex flex-col font-sans select-none overflow-hidden bg-surface">
      <div className="atmosphere" />

      {/* ── Top Navigation ───────────────────────────────────────────────────── */}
      <nav className="h-14 border-b border-white/10 flex items-center justify-between px-6 bg-nav sticky top-0 z-50">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-pink-500 to-violet-600 rounded-md shrink-0" />
            <span
              className="font-black tracking-tighter text-xl uppercase italic cursor-pointer"
              onClick={() => setProject(null)}
            >
              Profy
            </span>
          </div>

          {/* View mode switcher */}
          {project && (
            <div className="hidden md:flex gap-1 bg-white/5 p-1 rounded-lg border border-white/5">
              {(['code', 'split', 'preview'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all',
                    viewMode === mode ? 'bg-white text-black' : 'text-white/40 hover:text-white'
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-white/40 hover:text-white transition-colors"
          >
            <ChevronRight
              className={cn('w-4 h-4 transition-transform', sidebarOpen && 'rotate-180')}
            />
          </button>
          <div className="h-6 w-[1px] bg-white/10 mx-2" />
          <div className="flex -space-x-2">
            <div className="w-7 h-7 rounded-full bg-blue-500 border-2 border-nav flex items-center justify-center text-[10px] font-bold">
              ME
            </div>
            <div className="w-7 h-7 rounded-full bg-pink-500 border-2 border-nav flex items-center justify-center text-[10px] font-bold">
              AI
            </div>
          </div>
          <button className="px-5 py-1.5 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-zinc-200 transition-colors">
            Publish
          </button>
        </div>
      </nav>

      {/* ── Body ─────────────────────────────────────────────────────────────── */}
      <div className="flex-grow flex overflow-hidden">

        {/* Left Sidebar — File Explorer */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 256, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-panel border-r border-white/5 flex flex-col overflow-hidden shrink-0"
            >
              <div className="p-5 flex-1 overflow-y-auto">
                <div className="brutalist-label mb-4">Project Files</div>
                <ul className="space-y-1 text-[11px] font-medium font-mono">
                  {!project ? (
                    <li className="text-white/20 italic p-2 border border-dashed border-white/10 rounded">
                      No files active
                    </li>
                  ) : (
                    project.files.map((file, i) => (
                      <li
                        key={i}
                        onClick={() => file.type === 'file' && setSelectedFile(file)}
                        className={cn(
                          'flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors',
                          selectedFile?.path === file.path
                            ? 'bg-white/5 text-pink-400 italic'
                            : 'text-white/40 hover:text-white hover:bg-white/5'
                        )}
                      >
                        <span
                          className={cn(
                            'w-1 h-1 rounded-full',
                            file.type === 'folder' ? 'bg-zinc-700' : 'bg-current opacity-30'
                          )}
                        />
                        {file.path}
                      </li>
                    ))
                  )}
                </ul>
              </div>

              {/* Sync status */}
              <div className="mt-auto p-4 border-t border-white/5 bg-black/20">
                <div className="bg-zinc-950 p-3 border border-white/10 rounded-xl">
                  <div className="text-[9px] font-black text-pink-500 uppercase mb-2 flex justify-between">
                    <span>Sync Status</span>
                    <span>99.2%</span>
                  </div>
                  <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '99%' }}
                      className="h-full bg-pink-500"
                    />
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Central Workspace */}
        <main className="flex-grow flex flex-col relative bg-surface overflow-hidden">
          <AnimatePresence mode="wait">
            {!project ? (
              /* ── Welcome Screen ── */
              <motion.div
                key="welcome"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex flex-col items-center justify-center p-8"
              >
                <div className="mb-12 text-center">
                  <h1 className="text-[12vw] leading-[0.8] font-black tracking-[-0.08em] uppercase mb-8 select-none">
                    Fast<br />
                    <span className="text-pink-500 italic">Bold</span>
                    <br />
                    Apps
                  </h1>
                  <p className="text-white/30 text-sm font-bold uppercase tracking-[0.2em] mb-12">
                    Pioneering the future of elite design
                  </p>
                </div>
                <CommandBar onExecute={handleExecute} isLoading={isLoading} />
              </motion.div>
            ) : (
              /* ── Workspace ── */
              <motion.div
                key="workspace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col"
              >
                <div className="flex-1 flex overflow-hidden">
                  {/* Code Editor Panel */}
                  <AnimatePresence mode="popLayout">
                    {(viewMode === 'split' || viewMode === 'code') && (
                      <motion.div
                        initial={{ flex: 0, opacity: 0 }}
                        animate={{ flex: viewMode === 'split' ? 1.2 : 1, opacity: 1 }}
                        exit={{ flex: 0, opacity: 0 }}
                        className="border-r border-white/5 flex flex-col overflow-hidden"
                      >
                        {selectedFile ? (
                          <CodeEditor
                            code={
                              project.files.find((f) => f.path === selectedFile.path)
                                ?.content || ''
                            }
                            onChange={(code) =>
                              updateFileContent(selectedFile.path, code)
                            }
                            fileName={selectedFile.name}
                          />
                        ) : (
                          <div className="flex-1 flex items-center justify-center text-white/10 uppercase tracking-widest text-xs font-black">
                            Select a file to begin synthesis
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Preview Panel */}
                  <AnimatePresence mode="popLayout">
                    {(viewMode === 'split' || viewMode === 'preview') && (
                      <motion.div
                        initial={{ flex: 0, opacity: 0 }}
                        animate={{ flex: 1, opacity: 1 }}
                        exit={{ flex: 0, opacity: 0 }}
                        className="flex flex-col bg-zinc-950 overflow-hidden"
                      >
                        <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between bg-black/40">
                          <div className="flex items-center space-x-3">
                            <Eye className="w-3 h-3 text-white/40" />
                            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                              Live Viewport
                            </span>
                          </div>
                          <div className="bg-white/5 px-2 py-0.5 rounded text-[8px] font-bold text-white/30 font-mono">
                            1280 × 720
                          </div>
                        </div>

                        <div className="flex-1 flex items-center justify-center p-8 bg-[radial-gradient(circle_at_50%_0%,rgba(251,113,133,0.05)_0%,transparent_70%)] relative">
                          <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col aspect-video relative group">
                            {project.status === 'building' ? (
                              <div className="flex-grow flex flex-col items-center justify-center p-12 text-center text-black">
                                <div className="w-8 h-8 border-2 border-black/10 border-t-pink-500 rounded-full animate-spin mb-4" />
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-20">
                                  Synthesising Preview
                                </p>
                              </div>
                            ) : (
                              <div className="flex-grow flex flex-col items-center justify-center p-8 text-center text-black relative z-10">
                                <h2 className="text-4xl font-black tracking-tighter leading-[0.85] uppercase mb-4">
                                  {project.name.split(' ').map((word, i) => (
                                    <React.Fragment key={i}>
                                      <span className={i % 2 === 1 ? 'text-pink-600' : ''}>
                                        {word}
                                      </span>
                                      {i < project.name.split(' ').length - 1 && <br />}
                                    </React.Fragment>
                                  ))}
                                </h2>
                                <p className="text-[10px] text-black/40 max-w-xs font-bold uppercase tracking-widest leading-relaxed">
                                  {project.description}
                                </p>
                                <div className="mt-8 flex gap-2">
                                  <div className="px-4 py-2 bg-black text-white text-[9px] font-black uppercase tracking-widest rounded transition-transform hover:scale-105">
                                    Get Started
                                  </div>
                                  <div className="px-4 py-2 border-2 border-black/10 text-black text-[9px] font-black uppercase tracking-widest rounded hover:bg-black/5">
                                    Learn More
                                  </div>
                                </div>
                              </div>
                            )}
                            <div className="h-10 border-t border-black/5 flex items-center justify-between px-6 bg-zinc-50/50">
                              <div className="font-black uppercase text-[8px] tracking-widest opacity-30 italic">
                                PROFY.ENGINE / RUNTIME
                              </div>
                              <div className="flex gap-2">
                                <div className="w-6 h-1 bg-black/10 rounded-full" />
                                <div className="w-2 h-1 bg-pink-500 rounded-full" />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Preview status bar */}
                        <div className="h-10 px-4 border-t border-white/5 flex items-center justify-between bg-black/20 text-[9px] font-mono text-white/30">
                          <div className="flex items-center space-x-4 uppercase tracking-tighter">
                            <span className="flex items-center">
                              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2" />
                              Hot Reload Active
                            </span>
                            <span>Latency: 12ms</span>
                          </div>
                          <button className="hover:text-white transition-colors uppercase font-bold">
                            Inspect Console
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Bottom Prompt Bar */}
                <div className="p-4 border-t border-white/5 bg-panel/50 backdrop-blur-md">
                  <CommandBar onExecute={handleExecute} isLoading={isLoading} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Right Sidebar — Neural Log (welcome screen only) */}
        {!project && (
          <aside className="w-80 border-l border-white/5 bg-panel flex flex-col">
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <span className="brutalist-label">Neural Log</span>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold text-pink-500 animate-pulse uppercase">
                  Active
                </span>
                <div className="w-1.5 h-1.5 bg-pink-500 rounded-full" />
              </div>
            </div>
            <div className="flex-grow p-4 overflow-y-auto space-y-3 font-mono text-[10px]">
              <div className="p-2.5 bg-white/5 border border-white/5 rounded-lg">
                <p className="text-white/40 italic uppercase text-[8px] tracking-widest mb-1">
                  Status Report
                </p>
                <p className="text-white/60 leading-relaxed">
                  System awaiting prompt for synthesis. Go backend connection stable.
                </p>
              </div>
              <div className="p-2.5 bg-white/5 border border-white/5 rounded-lg">
                <p className="text-white/40 italic uppercase text-[8px] tracking-widest mb-1">
                  Stack
                </p>
                <p className="text-white/60 leading-relaxed">
                  Backend → Go / Gin &nbsp;|&nbsp; Frontend → Next.js App Router
                </p>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* ── Footer Status Bar ────────────────────────────────────────────────── */}
      <footer className="h-8 border-t border-white/10 bg-nav flex items-center justify-between px-4 text-[9px] font-black font-mono text-white/30 uppercase tracking-tight">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
            <span>Uplink Established</span>
          </div>
          <span className="hidden sm:inline">
            Commit: <span className="text-white/60">0A7F2D1</span>
          </span>
        </div>
        <div className="flex items-center gap-6">
          <span className="hidden md:inline">Go + Next.js v15</span>
          <span className="text-pink-500 font-black tracking-widest underline decoration-2">
            PROFY.DEV
          </span>
        </div>
      </footer>
    </div>
  );
}
