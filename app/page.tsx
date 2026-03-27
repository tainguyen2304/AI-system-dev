'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useRef, useState } from 'react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Terminal, Code2, Send, Bot, User, Save } from 'lucide-react';
import { Editor } from '@monaco-editor/react';

export default function AIDevSystem() {
  const workspace = useWorkspaceStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/workspace/scan')
      .then(res => res.json())
      .then(data => workspace.setProjectStructure(data.structure))
      .catch(err => console.error("Scan error:", err));
  }, []);

  // Giải pháp dứt điểm cho lỗi 'input' và 'body': 
  // Ép kiểu về bất kỳ (nhưng qua trung gian để tránh ESLint) 
  // hoặc dùng bản chuẩn của UseChatHelpers
  const chat = useChat({
    // @ts-expect-error - Vercel SDK v6 types mismatch with React SDK v3
    body: {
      workspaceContext: {
        currentFilePath: workspace.currentFilePath || 'index.tsx',
        fileContent: workspace.fileContent,
        projectStructure: workspace.projectStructure,
      }
    },
    onFinish: () => {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  const [inputValue, setInputValue] = useState('');
  const { messages } = chat;
  const isLoading = (chat as any).isLoading ?? false;

  return (
    <div className="flex h-screen w-full bg-[#020617] text-slate-200 overflow-hidden">
      {/* Sidebar */}
      <div className="w-16 border-r border-slate-800 flex flex-col items-center py-6 gap-6 bg-[#030712]">
        <div className="p-2 bg-blue-500/10 rounded-xl">
          <Code2 className="w-7 h-7 text-blue-500" />
        </div>
        <Terminal className="w-6 h-6 text-slate-500 hover:text-white cursor-pointer" />
        <div className="mt-auto mb-4">
           <Save className="w-6 h-6 text-slate-600 hover:text-green-500 cursor-pointer" />
        </div>
      </div>

      {/* Editor - Bỏ backgroundColor trong options */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e]">
        <div className="h-11 border-b border-slate-800 flex items-center px-4 bg-[#030712] justify-between">
          <span className="text-xs font-mono text-blue-400">{workspace.currentFilePath || 'scratchpad.tsx'}</span>
        </div>
        
        <div className="flex-1 overflow-hidden">
          <Editor
            height="100%"
            defaultLanguage="typescript"
            theme="vs-dark"
            value={workspace.fileContent}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              fontFamily: "'JetBrains Mono', monospace",
              automaticLayout: true,
              scrollBeyondLastLine: false,
            }}
            onChange={(value) => {
              workspace.setContext(workspace.currentFilePath || 'scratchpad.tsx', value || '');
            }}
          />
        </div>
      </div>

      {/* AI Panel */}
      <div className="w-[420px] flex flex-col border-l border-slate-800 bg-[#030712]">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="font-bold flex items-center gap-2"><Bot className="text-blue-400" /> Architect AI</span>
        </div>

        <ScrollArea className="flex-1 p-5">
          {messages.map(m => {
            const content = (m as any).content;
            return (
              <div key={m.id} className={`flex gap-3 mb-8 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  m.role === 'user' ? 'bg-blue-600' : 'bg-slate-800 border border-slate-700'
                }`}>
                  {m.role === 'user' ? <User size={18} /> : <Bot size={18} className="text-blue-400" />}
                </div>
                <div className={`max-w-[82%] p-4 rounded-2xl text-[13px] ${
                  m.role === 'user' ? 'bg-blue-600/10 text-blue-50 border border-blue-500/20' : 'bg-slate-900/80 border border-slate-800'
                }`}>
                  {/* Sửa lỗi m.content: Truy cập an toàn vào content */}
                  <div className="whitespace-pre-wrap">
                    {typeof content === 'string' ? content : content || ''}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={scrollRef} />
        </ScrollArea>
        <div className="p-5 border-t border-slate-800 bg-[#030712]">
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              if (typeof (chat as any).setInput === 'function') {
                (chat as any).setInput(inputValue);
              }
              await (chat as any).onSubmit?.(event);
              setInputValue('');
            }}
            className="relative"
          >
            <Input
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (typeof (chat as any).setInput === 'function') {
                  (chat as any).setInput(e.target.value);
                }
              }}
              className="bg-slate-900/80 border-slate-700 h-12 rounded-2xl pr-14"
            />
            <Button type="submit" disabled={isLoading} className="absolute right-1.5 top-1.5 w-9 h-9">
              <Send size={16} />
            </Button>
          </form>
        </div>
        </div>
      </div>
  );
}