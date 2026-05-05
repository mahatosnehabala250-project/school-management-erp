'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useStore } from '@/store';
import { apiPost } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Bot,
  Send,
  Trash2,
  Sparkles,
  User,
  Loader2,
  Lightbulb,
  BookOpen,
  BarChart3,
  MessageSquare,
  GraduationCap,
  IndianRupee,
  CalendarDays,
  X,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const suggestedPrompts = [
  {
    icon: BarChart3,
    label: 'Dashboard Insights',
    prompt: 'What should I focus on today based on the school dashboard?',
    color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
  },
  {
    icon: GraduationCap,
    label: 'Student Performance',
    prompt: 'Give me tips to improve student performance and engagement',
    color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
  },
  {
    icon: IndianRupee,
    label: 'Fee Management',
    prompt: 'What strategies can I use to improve fee collection?',
    color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800',
  },
  {
    icon: BookOpen,
    label: 'Attendance Tips',
    prompt: 'How can I improve student attendance across all classes?',
    color: 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-800',
  },
  {
    icon: CalendarDays,
    label: 'Exam Planning',
    prompt: 'Help me plan an effective exam schedule for this term',
    color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800',
  },
  {
    icon: MessageSquare,
    label: 'Parent Communication',
    prompt: 'Draft a professional notice to parents about upcoming PTM',
    color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-800',
  },
];

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md shrink-0">
        <Bot className="h-4 w-4 text-white" />
      </div>
      <div className="rounded-2xl rounded-tl-sm bg-gray-100 dark:bg-gray-800 px-4 py-3">
        <div className="flex items-center gap-1.5">
          <motion.div
            className="h-2 w-2 rounded-full bg-emerald-500"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
          />
          <motion.div
            className="h-2 w-2 rounded-full bg-emerald-400"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }}
          />
          <motion.div
            className="h-2 w-2 rounded-full bg-emerald-300"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }}
          />
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div
        className={`flex h-8 w-8 items-center justify-center rounded-full shrink-0 shadow-sm ${
          isUser
            ? 'bg-gradient-to-br from-gray-700 to-gray-800 dark:from-gray-600 dark:to-gray-700'
            : 'bg-gradient-to-br from-emerald-500 to-teal-500'
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4 text-white" />
        ) : (
          <Bot className="h-4 w-4 text-white" />
        )}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
          isUser
            ? 'rounded-tr-sm bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
            : 'rounded-tl-sm bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
        }`}
      >
        <div className="text-sm leading-relaxed whitespace-pre-wrap">
          {message.content}
        </div>
        <p
          className={`text-[10px] mt-1.5 ${
            isUser ? 'text-white/60' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          {message.timestamp.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </motion.div>
  );
}

export default function AIAssistantPage() {
  const { user } = useStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Focus textarea on mount
  useEffect(() => {
    setTimeout(() => textareaRef.current?.focus(), 300);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: text.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput('');
      setIsLoading(true);

      try {
        const res: { success: boolean; response: string; messageCount: number } =
          await apiPost('/api/ai-assistant', {
            message: text.trim(),
            sessionId: 'main',
            userName: user?.name || 'User',
            role: user?.role || 'ADMIN',
          });

        if (res.success && res.response) {
          const assistantMessage: Message = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: res.response,
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
        } else {
          throw new Error('Invalid response');
        }
      } catch (err: any) {
        toast.error(err.message || 'AI Assistant error. Please try again.');
        setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, user]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = async () => {
    try {
      await fetch('/api/ai-assistant?sessionId=main', { method: 'DELETE' });
      setMessages([]);
      toast.success('Conversation cleared');
    } catch {
      toast.error('Failed to clear conversation');
    }
  };

  const handleSuggestion = (prompt: string) => {
    sendMessage(prompt);
  };

  return (
    <div
      className={`flex flex-col ${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-background'
          : 'h-[calc(100vh-8rem)]'
      }`}
    >
      {/* Header */}
      <Card className="rounded-t-xl rounded-b-none border-b-0 shadow-sm">
        <div className="flex items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <motion.div
              className="relative"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity, repeatDelay: 5 }}
            >
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-br from-emerald-400/20 to-teal-400/20 blur-sm" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20">
                <Bot className="h-5 w-5 text-white" />
              </div>
            </motion.div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                Vidya AI Assistant
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="h-2.5 w-2.5" />
                  AI Powered
                </span>
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Ask anything about your school management
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearChat}
                className="text-gray-500 hover:text-red-500 h-8 w-8 p-0"
                title="Clear chat"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 h-8 w-8 p-0"
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
            {isFullscreen && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFullscreen(false)}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Chat Area */}
      <Card className="flex-1 rounded-none border-y-0 shadow-none overflow-hidden">
        <ScrollArea className="h-full" ref={scrollRef}>
          <div className="p-4 md:p-6 space-y-4">
            {/* Welcome message */}
            {messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center text-center py-8"
              >
                <div className="relative mb-5">
                  <div className="absolute -inset-4 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/20 dark:to-teal-900/20 blur-xl" />
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-xl shadow-emerald-500/20">
                    <Bot className="h-10 w-10 text-white" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  Namaste! Main Vidya AI hoon
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 max-w-md">
                  Aapki school management ke baare mein kuch bhi poochen — attendance, fees, exams, ya kuch bhi!
                </p>
                <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  <span>Neeche kisi suggestion pe click karein ya apna sawaal type karein</span>
                </div>
              </motion.div>
            )}

            {/* Suggested Prompts */}
            {messages.length === 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 mt-2">
                {suggestedPrompts.map((s, idx) => (
                  <motion.button
                    key={s.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 + idx * 0.06 }}
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSuggestion(s.prompt)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all duration-200 hover:shadow-md ${s.color}`}
                  >
                    <s.icon className="h-4 w-4 shrink-0" />
                    <span className="text-xs font-medium truncate">{s.label}</span>
                  </motion.button>
                ))}
              </div>
            )}

            {/* Messages */}
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}

            {/* Typing Indicator */}
            {isLoading && <TypingIndicator />}
          </div>
        </ScrollArea>
      </Card>

      {/* Input Area */}
      <Card className="rounded-b-xl rounded-t-none border-t-0 shadow-sm">
        <div className="p-3 md:p-4">
          <div className="flex items-end gap-2">
            <div className="flex-1 relative">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Apna sawaal type karein..."
                disabled={isLoading}
                className="min-h-[44px] max-h-[120px] resize-none rounded-xl border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm pr-12 focus:border-emerald-400 dark:focus:border-emerald-500 focus:ring-1 focus:ring-emerald-400/20 dark:focus:ring-emerald-500/20 transition-all"
                rows={1}
              />
              <div className="absolute right-1.5 bottom-1.5">
                <Button
                  size="sm"
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isLoading}
                  className="h-8 w-8 rounded-lg p-0 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-sm disabled:opacity-40 disabled:shadow-none transition-all"
                >
                  {isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-2 text-center">
            AI may make mistakes. Verify important information from official records.
          </p>
        </div>
      </Card>
    </div>
  );
}
