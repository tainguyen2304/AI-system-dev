'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect } from 'react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { Sidebar } from './components/Sidebar';
import { CodeEditor } from './components/CodeEditor';
import { ChatPanel } from './components/ChatPanel';

export default function AIDevSystem() {
  const { 
    currentFilePath, 
    fileContent, 
    projectStructure, 
    setProjectStructure, 
    setContext 
  } = useWorkspaceStore();

  // 1. Tách logic scan ra khỏi UI
  useEffect(() => {
    const scanWorkspace = async () => {
      try {
        const res = await fetch('/api/workspace/scan');
        const data = await res.json();
        setProjectStructure(data.structure);
      } catch (err) {
        console.error("Scan error:", err);
      }
    };
    scanWorkspace();
  }, [setProjectStructure]);

  // 2. Cấu hình chat chuẩn mực (Fix lỗi types)
  const chatHelpers = useChat({
    body: {
      workspaceContext: {
        currentFilePath: currentFilePath || 'index.tsx',
        fileContent,
        projectStructure,
      }
    },
  });

  return (
    <div className="flex h-screen w-full bg-[#020617] text-slate-200 overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e]">
        <CodeEditor 
          path={currentFilePath} 
          content={fileContent} 
          onUpdate={setContext} 
        />
      </main>

      <aside className="w-[420px] flex flex-col border-l border-slate-800 bg-[#030712]">
        <ChatPanel {...chatHelpers} />
      </aside>
    </div>
  );
}