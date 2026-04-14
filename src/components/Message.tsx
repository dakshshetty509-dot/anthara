import ReactMarkdown from 'react-markdown';
import { cn } from '@/src/lib/utils';
import { User, Bot } from 'lucide-react';
import { motion } from 'motion/react';

interface MessageProps {
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
}

export const Message = ({ role, text, isStreaming }: MessageProps) => {
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex w-full gap-4 p-4 md:p-6",
        isUser ? "bg-transparent" : "bg-gray-50/50 dark:bg-gray-900/50"
      )}
    >
      <div className={cn(
        "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-md border shadow",
        isUser ? "bg-white dark:bg-gray-800" : "bg-blue-600 text-white border-blue-600"
      )}>
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        <p className="text-sm font-medium leading-none text-gray-500 dark:text-gray-400">
          {isUser ? "You" : "Gemini 3"}
        </p>
        <div className={cn(
          "prose prose-sm dark:prose-invert max-w-none break-words",
          isUser ? "text-gray-800 dark:text-gray-200" : "text-gray-900 dark:text-gray-100"
        )}>
          <ReactMarkdown>{text}</ReactMarkdown>
          {isStreaming && (
            <span className="inline-block h-4 w-1 animate-pulse bg-blue-600 ml-1" />
          )}
        </div>
      </div>
    </motion.div>
  );
};
