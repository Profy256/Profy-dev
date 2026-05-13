import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, Box as Cube, Code, LifeBuoy, History, Settings, ChevronRight, Activity, Terminal, Eye, Edit3 } from 'lucide-react';
import { CommandBar } from './components/CommandBar';
import { GlassCard } from './components/GlassCard';
import { CodeEditor } from './components/CodeEditor';
import { ProjectState, LogEntry, ProjectFile } from './types';
import { generateAppStructure } from './services/geminiService';
import { cn } from './lib/utils';

export default function App() {
  const [project, setProject] = useState<ProjectState | null>(null);
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [viewMode, setViewMode] = useState<'split' | 'code' | 'preview'>('split');
  const logEndRef = useRef<HTMLDivElement>(null);

  const targetBackend = 'go';
  const targetFrontend = 'nextjs';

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
    setProject(prev => prev ? { ...prev, logs: [newLog, ...prev.logs].slice(0, 50) } : null);
  };

  const handleExecute = async (prompt: string) => {
    setIsLoading(true);
    const initialProject: ProjectState = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'NEW PROJECT',
      description: prompt,
      status: 'building',
      lastPrompt: prompt,
      backend: targetBackend,
      frontend: targetFrontend,
      files: [],
      logs: [{ id: '1', timestamp: Date.now(), message: `SYSTEM INITIALIZED for ${targetBackend.toUpperCase()} + ${targetFrontend.toUpperCase()}`, type: 'ai' }],
    };
    setProject(initialProject);
    setSelectedFile(null);

    try {
      addLog(`SYNCING WITH NEURAL ENGINE (GO/NEXTJS)...`, "ai");
      const structure = await generateAppStructure(prompt);
      if (structure) {
        addLog(`BLUEPRINT GENERATED: ${structure.name.toUpperCase()}`, "success");
        setProject(prev => prev ? { ...prev, name: structure.name, files: structure.files, status: 'ready' } : null);
        
        // Auto-select first file
        const firstFile = structure.files.find((f: ProjectFile) => f.type === 'file');
        if (firstFile) setSelectedFile(firstFile);
      }
    } catch (error) {
      addLog("CRITICAL ERROR: SYNTHESIS FAILED.", "error");
      setProject(prev => prev ? { ...prev, status: 'error' } : null);
    } finally {
      setIsLoading(false);
    }
  };

  const updateFileContent = (path: string, newContent: string) => {
    setProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        files: prev.files.map(f => f.path === path ? { ...f, content: newContent } : f)
      };
    });
  };

  return (
    <div className="min-h-screen relative flex flex-col font-sans select-none selection:bg-pink-500/30 overflow-hidden bg-surface">
      <div className="atmosphere" />
      
      {/* Top Navigation */}
      <nav className="h-14 border-b border-white/10 flex items-center justify-between px-6 bg-nav sticky top-0 z-50">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-pink-500 to-violet-600 rounded-md shrink-0"></div>
            <span className="font-black tracking-tighter text-xl uppercase italic cursor-pointer" onClick={() => setProject(null)}>Profy</span>
          </div>
          {project && (
            <div className="hidden md:flex gap-1 bg-white/5 p-1 rounded-lg border border-white/5">
              <button 
                onClick={() => setViewMode('code')}
                className={cn("px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all", viewMode === 'code' ? "bg-white text-black" : "text-white/40 hover:text-white")}
              >
                Code
              </button>
              <button 
                onClick={() => setViewMode('split')}
                className={cn("px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all", viewMode === 'split' ? "bg-white text-black" : "text-white/40 hover:text-white")}
              >
                Split
              </button>
              <button 
                onClick={() => setViewMode('preview')}
                className={cn("px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all", viewMode === 'preview' ? "bg-white text-black" : "text-white/40 hover:text-white")}
              >
                Preview
              </button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-white/40 hover:text-white transition-colors">
             <ChevronRight className={cn("w-4 h-4 transition-transform", sidebarOpen && "rotate-180")} />
          </button>
          <div className="h-6 w-[1px] bg-white/10 mx-2" />
          <div className="flex -space-x-2">
            <div className="w-7 h-7 rounded-full bg-blue-500 border-2 border-nav flex items-center justify-center text-[10px] font-bold">ME</div>
            <div className="w-7 h-7 rounded-full bg-pink-500 border-2 border-nav flex items-center justify-center text-[10px] font-bold">AI</div>
          </div>
          <button className="px-5 py-1.5 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-zinc-200 transition-colors">Publish</button>
        </div>
      </nav>

      <div className="flex-grow flex overflow-hidden">
        {/* Left Sidebar */}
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
                    <li className="text-white/20 italic p-2 border border-dashed border-white/10 rounded">No files active</li>
                  ) : (
                    project.files.map((file, i) => (
                      <li 
                        key={i} 
                        onClick={() => file.type === 'file' && setSelectedFile(file)}
                        className={cn(
                        "flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors group",
                        selectedFile?.path === file.path ? "bg-white/5 text-pink-400 italic" : "text-white/40 hover:text-white hover:bg-white/5"
                      )}>
                        <span className={cn("w-1 h-1 rounded-full", file.type === 'folder' ? 'bg-zinc-700' : 'bg-current opacity-30')} />
                        {file.path}
                      </li>
                    ))
                  )}
                </ul>
              </div>
              
              <div className="mt-auto p-4 border-t border-white/5 bg-black/20">
                <div className="bg-zinc-950 p-3 border border-white/10 rounded-xl">
                  <div className="text-[9px] font-black text-pink-500 uppercase mb-2 flex justify-between">
                    <span>Sync Status</span>
                    <span>99.2%</span>
                  </div>
                  <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: "99%" }} className="h-full bg-pink-500" />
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
              <motion.div 
                key="welcome"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex flex-col items-center justify-center p-8"
              >
                <div className="mb-12 text-center">
                  <h1 className="text-[12vw] leading-[0.8] font-black tracking-[-0.08em] uppercase mb-8 select-none">
                    Fast<br/><span className="text-pink-500 italic">Bold</span><br/>Apps
                  </h1>
                  <p className="text-white/30 text-sm font-bold uppercase tracking-[0.2em] mb-12">Pioneering the future of elite design</p>
                </div>
                <CommandBar onExecute={handleExecute} isLoading={isLoading} />
              </motion.div>
            ) : (
              <motion.div 
                key="workspace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col"
              >
                {/* Horizontal split for Editor and Preview */}
                <div className="flex-1 flex overflow-hidden">
                  {/* Editor Section */}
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
                            code={project.files.find(f => f.path === selectedFile.path)?.content || ''} 
                            onChange={(code) => updateFileContent(selectedFile.path, code)}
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

                  {/* Preview Section */}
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
                            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Live Viewport</span>
                          </div>
                          <div className="bg-white/5 px-2 py-0.5 rounded text-[8px] font-bold text-white/30 font-mono">1280 x 720</div>
                        </div>
                        
                        <div className="flex-1 flex items-center justify-center p-8 bg-[radial-gradient(circle_at_50%_0%,rgba(251,113,133,0.05)_0%,transparent_70%)] relative">
                          <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col aspect-video relative group">
                            {project.status === 'building' ? (
                              <div className="flex-grow flex flex-col items-center justify-center p-12 text-center text-black">
                                <div className="w-8 h-8 border-2 border-black/10 border-t-pink-500 rounded-full animate-spin mb-4" />
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-20">Synthesizing Preview</p>
                              </div>
                            ) : (
                              <div className="flex-grow flex flex-col items-center justify-center p-8 text-center text-black relative z-10">
                                <h2 className="text-4xl font-black tracking-tighter leading-[0.85] uppercase mb-4">
                                  {project.name.split(' ').map((word, i) => (
                                    <React.Fragment key={i}>
                                      <span className={i % 2 === 1 ? "text-pink-600" : ""}>{word}</span>
                                      {i < project.name.split(' ').length - 1 && <br />}
                                    </React.Fragment>
                                  ))}
                                </h2>
                                <p className="text-[10px] text-black/40 max-w-xs font-bold uppercase tracking-widest leading-relaxed">
                                  {project.description}
                                </p>
                                
                                {/* Simulated interactive element */}
                                <div className="mt-8 flex gap-2">
                                  <div className="px-4 py-2 bg-black text-white text-[9px] font-black uppercase tracking-widest rounded transition-transform hover:scale-105">Get Started</div>
                                  <div className="px-4 py-2 border-2 border-black/10 text-black text-[9px] font-black uppercase tracking-widest rounded transition-all hover:bg-black/5">Learn More</div>
                                </div>
                              </div>
                            )}
                            
                            <div className="h-10 border-t border-black/5 flex items-center justify-between px-6 bg-zinc-50/50">
                              <div className="font-black uppercase text-[8px] tracking-widest opacity-30 italic">PROFY.ENGINE / RUNTIME</div>
                              <div className="flex gap-2">
                                <div className="w-6 h-1 bg-black/10 rounded-full"></div>
                                <div className="w-2 h-1 bg-pink-500 rounded-full"></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Status bar for preview */}
                        <div className="h-10 px-4 border-t border-white/5 flex items-center justify-between bg-black/20 text-[9px] font-mono text-white/30">
                           <div className="flex items-center space-x-4 uppercase tracking-tighter">
                             <span className="flex items-center"><span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2" /> Hot Reload Active</span>
                             <span>Latency: 12ms</span>
                           </div>
                           <button className="hover:text-white transition-colors uppercase font-bold">Inspect Console</button>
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

        {/* Right Sidebar: AI Logs (Minimized in split view) */}
        {!project && (
          <aside className="w-80 border-l border-white/5 bg-panel flex flex-col">
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <span className="brutalist-label">Neural Log</span>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold text-pink-500 animate-pulse uppercase">Active</span>
                <div className="w-1.5 h-1.5 bg-pink-500 rounded-full"></div>
              </div>
            </div>
            
            <div className="flex-grow p-4 overflow-y-auto space-y-3 font-mono text-[10px]">
              <div className="p-2.5 bg-white/5 border border-white/5 rounded-lg">
                <p className="text-white/40 italic uppercase text-[8px] tracking-widest mb-1">Status Report</p>
                <p className="text-white/60 leading-relaxed">System awaiting prompt for synthesis. Connection to Profy Engine stable.</p>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Footer Status Bar */}
      <footer className="h-8 border-t border-white/10 bg-nav flex items-center justify-between px-4 text-[9px] font-black font-mono text-white/30 uppercase tracking-tight">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            <span>Uplink Established</span>
          </div>
          <span className="hidden sm:inline">Commit: <span className="text-white/60">0A7F2D1</span></span>
        </div>
        <div className="flex items-center gap-6">
          <span className="hidden md:inline">React v19.0</span>
          <div className="flex items-center gap-1.5 hover:text-pink-500 transition-colors cursor-pointer">
             <span className="text-pink-500 font-black tracking-widest underline decoration-2 offset-2">PROFY.DEV</span>
          </div>
        </div>
      </footer>
    </div>
  );
}


function SidebarItem({ icon, label, active = false, collapsed = false }: { icon: React.ReactNode, label: string, active?: boolean, collapsed?: boolean }) {
  return (
    <button className={cn(
      "w-full flex items-center px-3 py-2.5 rounded-xl transition-all duration-200 group relative",
      active ? "bg-cyan-500/10 text-cyan-400" : "text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800/50",
      collapsed && "justify-center"
    )}>
      <div className={cn("flex items-center justify-center", collapsed ? "" : "min-w-[20px]")}>
        {icon}
      </div>
      <AnimatePresence>
        {!collapsed && (
          <motion.span 
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            className="ml-3 font-medium text-sm whitespace-nowrap overflow-hidden text-left flex-1"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
      {active && sidebarIndicator}
    </button>
  );
}

const sidebarIndicator = (
  <motion.div 
    layoutId="sidebar-active"
    className="absolute left-0 w-1 h-5 bg-cyan-400 rounded-r-full"
  />
);
