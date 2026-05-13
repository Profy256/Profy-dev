import React from 'react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/themes/prism-tomorrow.css';
import { cn } from '@/src/lib/utils';

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  fileName: string;
}

export function CodeEditor({ code, onChange, fileName }: CodeEditorProps) {
  return (
    <div className="flex flex-col h-full bg-zinc-950 font-mono">
      <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between bg-black/40">
        <span className="text-[10px] font-black text-pink-500 uppercase tracking-widest">{fileName}</span>
        <div className="flex space-x-2">
          <div className="w-2 h-2 rounded-full bg-red-500/20" />
          <div className="w-2 h-2 rounded-full bg-yellow-500/20" />
          <div className="w-2 h-2 rounded-full bg-green-500/20" />
        </div>
      </div>
      <div className="flex-1 overflow-auto custom-scrollbar">
        <Editor
          value={code}
          onValueChange={onChange}
          highlight={(code) => highlight(code, fileName.endsWith('.tsx') ? languages.tsx : languages.typescript, fileName)}
          padding={20}
          className="min-h-full text-[13px] leading-relaxed"
          style={{
            fontFamily: '"JetBrains Mono", monospace',
          }}
        />
      </div>
    </div>
  );
}
