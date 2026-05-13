'use client';

import React from 'react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/themes/prism-tomorrow.css';

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  fileName: string;
}

export function CodeEditor({ code, onChange, fileName }: CodeEditorProps) {
  const getLanguage = () => {
    if (fileName.endsWith('.tsx')) return languages.tsx;
    if (fileName.endsWith('.jsx')) return languages.jsx;
    if (fileName.endsWith('.go'))  return languages.clike;
    return languages.typescript;
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 font-mono">
      {/* Tab bar */}
      <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between bg-black/40">
        <span className="text-[10px] font-black text-pink-500 uppercase tracking-widest">
          {fileName}
        </span>
        <div className="flex space-x-2">
          <div className="w-2 h-2 rounded-full bg-red-500/20" />
          <div className="w-2 h-2 rounded-full bg-yellow-500/20" />
          <div className="w-2 h-2 rounded-full bg-green-500/20" />
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-auto">
        <Editor
          value={code}
          onValueChange={onChange}
          highlight={(c) => highlight(c, getLanguage(), fileName)}
          padding={20}
          className="min-h-full text-[13px] leading-relaxed"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        />
      </div>
    </div>
  );
}
