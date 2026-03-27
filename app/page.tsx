'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useRef } from 'react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Terminal, Code2, Send, Bot, User, Save, X } from 'lucide-react';
import { Editor } from '@monaco-editor/react';
import { FileTree } from '@/components/FileTree';
import { UpdateFileToolCall } from '@/types';


interface Mesasge {
  role: string
  id: string
  content: string
}
interface ChatHelpers {
  messages: Mesasge[];
  input: string;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
}

export default function AIDevSystem() {
  const workspace = useWorkspaceStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const currentFileContent = workspace.currentFilePath
    ? workspace.files[workspace.currentFilePath]
    : '';

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading
  } = useChat({
    // @ts-expect-error - Mismatch version AI SDK
    body: {
      workspaceContext: {
        currentFilePath: workspace.currentFilePath || 'scratchpad.tsx',
        fileContent: currentFileContent, // Sử dụng biến vừa lấy ra ở trên
        projectStructure: workspace.projectStructure,
      }
    },
    async onToolCall({ toolCall }) {
      // Kiểm tra tên tool để đảm bảo chúng ta đang xử lý đúng loại
      if (toolCall.toolName === 'updateFile') {
        // Ép kiểu về interface chúng ta đã định nghĩa
        const call = (toolCall as unknown) as UpdateFileToolCall;

        // Bây giờ 'call.args' sẽ có đầy đủ gợi ý (Autocomplete) và Type Safety
        const { path, content } = call.args;

        if (path && content) {
          // 1. Cập nhật vào Zustand Store
          workspace.updateFileContent(path, content);

          // 2. Chuyển Tab để người dùng thấy thay đổi
          workspace.selectTab(path);

          console.log(`[AI Agent] Success: Updated ${path}`);
        }
      }

      // Trả về void (không return gì) để thỏa mãn yêu cầu của SDK version mới
    }
  }) as unknown as ChatHelpers;


  const handleSave = async () => {
    const activePath = workspace.currentFilePath;
    const content = activePath ? workspace.files[activePath] : null;

    if (!activePath || content === null) return;

    try {
      const res = await fetch('/api/workspace/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: activePath, content }),
      });

      if (res.ok) {
        // Bạn có thể dùng Sonner hoặc Toast để thông báo ở đây
        alert(`Đã lưu: ${activePath.split('/').pop()}`);
      } else {
        alert("Lỗi khi lưu file");
      }
    } catch (err) {
      console.error("Save error:", err);
    }
  };


  useEffect(() => {
    fetch('/api/workspace/scan')
      .then(res => res.json())
      .then(data => {
        workspace.setProjectStructure(data.structure);
      })
      .catch(err => console.error("Scan error:", err));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault(); // Chặn trình duyệt mở hộp thoại Save web
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [workspace.currentFilePath, workspace.files]); // Re-bind khi file thay đổi

  return (
    <div className="flex h-screen w-full bg-[#020617] text-slate-200 overflow-hidden">
      {/* CỘT 1: Sidebar Control  */}
      <div className="w-16 border-r border-slate-800 flex flex-col items-center py-6 gap-6 bg-[#030712]">
        <div className="p-2 bg-blue-500/10 rounded-xl">
          <Code2 className="w-7 h-7 text-blue-500" />
        </div>
        <Terminal className="w-6 h-6 text-slate-500 hover:text-white cursor-pointer" />
        <div className="mt-auto mb-4" onClick={handleSave}>
          <Save className={`w-6 h-6 cursor-pointer transition-colors ${workspace.currentFilePath ? 'text-slate-400 hover:text-green-500' : 'text-slate-700 cursor-not-allowed'
            }`} />
        </div>
      </div>

      {/* CỘT 2: File Explorer (MỚI) */}
      <div className="w-64 border-r border-slate-800 bg-[#030712] flex flex-col">
        <div className="h-11 border-b border-slate-800 flex items-center px-4">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Explorer</span>
        </div>
        <ScrollArea className="flex-1 px-2">
          <FileTree nodes={workspace.projectStructure} />
        </ScrollArea>
      </div>

      {/* CỘT 3: Editor Panel */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e]">
        {/* THANH TABS (MỚI) */}
        <div className="h-11 border-b border-slate-800 flex items-center bg-[#030712] overflow-x-auto no-scrollbar">
          {workspace.openTabs.map(path => (
            <div
              key={path}
              onClick={() => workspace.selectTab(path)}
              className={`flex items-center gap-2 px-4 h-full border-r border-slate-800 cursor-pointer transition-all min-w-[120px] max-w-[200px] ${workspace.currentFilePath === path ? 'bg-[#1e1e1e] text-blue-400 border-t-2 border-t-blue-500' : 'bg-slate-900/50 text-slate-500'
                }`}
            >
              <span className="text-[11px] font-mono truncate">{path.split('/').pop()}</span>
              <X
                size={12}
                className="hover:text-red-400"
                onClick={(e) => { e.stopPropagation(); workspace.closeTab(path); }}
              />
            </div>
          ))}
        </div>

        {/* Editor Area */}
        <div className="flex-1 overflow-hidden">
          {workspace.currentFilePath ? (
            <Editor
              height="100%"
              theme="vs-dark"
              defaultLanguage="typescript"
              value={workspace.files[workspace.currentFilePath] || ''}
              onChange={(val) => workspace.updateFileContent(workspace.currentFilePath!, val || '')}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', monospace",
                automaticLayout: true,
                scrollBeyondLastLine: false,
              }}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-slate-600 italic">
              Select a file to start coding
            </div>
          )}
        </div>
      </div>

      {/* CỘT 4: AI Panel */}
      <div className="w-[420px] flex flex-col border-l border-slate-800 bg-[#030712]">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="font-bold flex items-center gap-2"><Bot className="text-blue-400" /> Architect AI</span>
        </div>

        <ScrollArea className="flex-1 p-5">
          {messages.map(m => (
            <div key={m.id} className={`flex gap-3 mb-8 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-blue-600' : 'bg-slate-800 border border-slate-700'
                }`}>
                {m.role === 'user' ? <User size={18} /> : <Bot size={18} className="text-blue-400" />}
              </div>
              <div className={`max-w-[82%] p-4 rounded-2xl text-[13px] ${m.role === 'user' ? 'bg-blue-600/10 text-blue-50 border border-blue-500/20' : 'bg-slate-900/80 border border-slate-800'
                }`}>
                {/* Sửa lỗi m.content: Truy cập an toàn vào content */}
                <div className="whitespace-pre-wrap">
                  {typeof m.content === 'string' ? m.content : m.content || ''}
                </div>
              </div>
            </div>
          ))}
          <div ref={scrollRef} />
        </ScrollArea>

        <div className="p-5 border-t border-slate-800 bg-[#030712]">
          <form onSubmit={handleSubmit} className="relative">
            <Input
              value={input}
              onChange={handleInputChange}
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