import { Message, UseChatHelpers } from 'ai/react';
import { useRef, useEffect } from 'react';
import { Bot, User, Send } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function ChatPanel({ messages, input, handleInputChange, handleSubmit, isLoading }: UseChatHelpers) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <>
      <div className="p-4 border-b border-slate-800 flex items-center gap-2">
        <Bot className="text-blue-400" /> <span className="font-bold text-sm">Architect AI</span>
      </div>

      <ScrollArea className="flex-1 p-5">
        {messages.map((m: Message) => (
          <ChatMessage key={m.id} message={m} />
        ))}
        <div ref={scrollRef} />
      </ScrollArea>

      <form onSubmit={handleSubmit} className="p-5 border-t border-slate-800 bg-[#030712] relative">
        <Input
          value={input}
          onChange={handleInputChange}
          placeholder="Ask AI to build something..."
          className="bg-slate-900/80 border-slate-700 h-12 rounded-2xl pr-14 focus-visible:ring-blue-500"
        />
        <Button 
          type="submit" 
          disabled={isLoading || !input.trim()} 
          className="absolute right-6.5 top-6.5 w-9 h-9"
        >
          <Send size={16} />
        </Button>
      </form>
    </>
  );
}

// Sub-component cho Message để code bớt lồng nhau (Nested hell)
function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex gap-3 mb-8 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
        isUser ? 'bg-blue-600' : 'bg-slate-800 border border-slate-700'
      }`}>
        {isUser ? <User size={18} /> : <Bot size={18} className="text-blue-400" />}
      </div>
      <div className={`max-w-[85%] p-4 rounded-2xl text-[13px] leading-relaxed ${
        isUser ? 'bg-blue-600/15 text-blue-50 border border-blue-500/20' : 'bg-slate-900/80 border border-slate-800'
      }`}>
        <div className="whitespace-pre-wrap">{message.content}</div>
      </div>
    </div>
  );
}