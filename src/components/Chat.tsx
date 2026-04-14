import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { getGeminiStream } from '@/src/services/geminiService';
import { Message } from './Message';

interface MessageData {
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
}

export const Chat = () => {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setError(null);
    setIsLoading(true);

    const newMessages: MessageData[] = [
      ...messages,
      { role: 'user', text: userMessage }
    ];
    setMessages(newMessages);

    try {
      // Prepare history for API
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const stream = await getGeminiStream(userMessage, history);
      
      let fullResponse = '';
      setMessages(prev => [...prev, { role: 'model', text: '', isStreaming: true }]);

      for await (const chunk of stream) {
        const text = chunk.text || '';
        fullResponse += text;
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last && last.role === 'model') {
            return [...prev.slice(0, -1), { role: 'model', text: fullResponse, isStreaming: true }];
          }
          return prev;
        });
      }

      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last && last.role === 'model') {
          return [...prev.slice(0, -1), { role: 'model', text: fullResponse, isStreaming: false }];
        }
        return prev;
      });

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  return (
    <div className="flex h-screen w-full flex-col bg-white dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-white/80 px-4 backdrop-blur dark:bg-gray-950/80">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Sparkles size={18} />
          </div>
          <h1 className="text-lg font-semibold tracking-tight">Gemini 3 Explorer</h1>
        </div>
        <button
          onClick={clearChat}
          className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-red-500 dark:text-gray-400 dark:hover:bg-gray-800"
          title="Clear chat"
        >
          <Trash2 size={18} />
        </button>
      </header>

      {/* Messages */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-900/20"
            >
              <Bot size={48} />
            </motion.div>
            <h2 className="mb-2 text-2xl font-bold tracking-tight">How can I help you today?</h2>
            <p className="max-w-md text-gray-500 dark:text-gray-400">
              I'm powered by Gemini 3, the latest model from Google. Ask me anything from coding questions to creative writing.
            </p>
            <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                "Explain quantum computing in simple terms",
                "Write a Python script to scrape a website",
                "Help me plan a 3-day trip to Tokyo",
                "Give me 5 creative ideas for a new app"
              ].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => setInput(suggestion)}
                  className="flex items-start rounded-xl border p-4 text-left transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
                >
                  <p className="text-sm font-medium">{suggestion}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-col pb-32">
            {messages.map((m, i) => (
              <Message key={i} role={m.role} text={m.text} isStreaming={m.isStreaming} />
            ))}
            {error && (
              <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Input */}
      <footer className="sticky bottom-0 border-t bg-white p-4 dark:bg-gray-950">
        <div className="mx-auto max-w-3xl">
          <form
            onSubmit={handleSubmit}
            className="relative flex items-center gap-2"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Message Gemini 3..."
              className="min-h-[52px] w-full resize-none rounded-xl border bg-gray-50 px-4 py-3 pr-12 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-gray-800 dark:bg-gray-900 dark:focus:border-blue-500 dark:focus:ring-blue-500"
              rows={1}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white transition-all hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 dark:disabled:bg-gray-800 dark:disabled:text-gray-600"
            >
              {isLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Send size={18} />
              )}
            </button>
          </form>
          <p className="mt-2 text-center text-[10px] text-gray-400">
            Gemini 3 can make mistakes. Consider checking important information.
          </p>
        </div>
      </footer>
    </div>
  );
};
