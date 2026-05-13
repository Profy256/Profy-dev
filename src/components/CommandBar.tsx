import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Zap, CornerDownLeft, Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface CommandBarProps {
  onExecute: (prompt: string) => void;
  isLoading: boolean;
}

export function CommandBar({ onExecute, isLoading }: CommandBarProps) {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onExecute(prompt);
      setPrompt('');
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4">
      <motion.form 
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <div className="relative flex items-center bg-[#121214] border border-white/10 rounded-2xl p-2 shadow-2xl">
          <div className="w-10 h-10 bg-pink-500 rounded-xl flex items-center justify-center shrink-0">
             {isLoading ? (
               <Loader2 className="w-5 h-5 text-white animate-spin" />
             ) : (
               <Zap className="w-5 h-5 text-white fill-current" />
             )}
          </div>
          
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Add a dark mode toggle and make the font more brutalist..."
            className="w-full bg-transparent border-none outline-none text-white placeholder:text-white/20 px-3 text-sm focus:ring-0"
            disabled={isLoading}
          />
          
          <div className="flex items-center gap-3 pr-2">
            <span className="text-[10px] font-bold text-white/30 uppercase hidden sm:inline">⌘ K</span>
            <button
              type="submit"
              disabled={!prompt.trim() || isLoading}
              className={cn(
                "p-2 rounded-lg transition-all duration-200",
                prompt.trim() && !isLoading 
                  ? "text-white hover:bg-white/5" 
                  : "text-white/20 cursor-not-allowed"
              )}
            >
              <CornerDownLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.form>
    </div>
  );
}
