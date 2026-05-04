'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useStore } from '@/store';
import { apiFetch, apiPost } from '@/lib/api';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  MessageSquarePlus,
  Search,
  Send,
  Mail,
  ArrowLeft,
  Megaphone,
  Clock,
  X,
  Loader2,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

// ─── Types ────────────────────────────────────────────────
interface MessageUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string | null;
  sender: MessageUser;
  receiver: MessageUser | null;
  subject: string | null;
  content: string;
  priority: 'NORMAL' | 'IMPORTANT' | 'URGENT';
  status: 'SENT' | 'READ' | 'ARCHIVED';
  isBroadcast: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UserOption {
  id: string;
  name: string;
  role: string;
}

// ─── Helpers ──────────────────────────────────────────────
function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getAvatarColor(id: string): string {
  const colors = [
    'from-emerald-400 to-teal-500',
    'from-amber-400 to-orange-500',
    'from-violet-400 to-purple-500',
    'from-rose-400 to-pink-500',
    'from-teal-400 to-cyan-500',
    'from-orange-400 to-red-500',
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

function getRoleColor(role: string): string {
  const map: Record<string, string> = {
    ADMIN: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    TEACHER: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    PARENT: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
    STUDENT: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  };
  return map[role] || 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
}

function getRoleLabel(role: string): string {
  const map: Record<string, string> = {
    ADMIN: 'Admin',
    TEACHER: 'Teacher',
    PARENT: 'Parent',
    STUDENT: 'Student',
  };
  return map[role] || role;
}

function getRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function getPriorityConfig(priority: string) {
  switch (priority) {
    case 'URGENT':
      return { label: 'Urgent', className: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300', dot: 'bg-red-500' };
    case 'IMPORTANT':
      return { label: 'Important', className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300', dot: 'bg-amber-500' };
    default:
      return { label: 'Normal', className: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400', dot: 'bg-gray-400' };
  }
}

// ─── Animation variants ───────────────────────────────────
const fadeInUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25 },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.05 } },
};

const messageBubble = {
  initial: { opacity: 0, scale: 0.95, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  transition: { type: 'spring', stiffness: 400, damping: 25 },
};

// ─── Loading Skeleton ─────────────────────────────────────
function InboxSkeleton() {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-start gap-3 p-3 rounded-xl">
          <Skeleton className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-full" />
          </div>
          <Skeleton className="h-3 w-12 shrink-0" />
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────
export default function ChatPage() {
  const { user } = useStore();
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  // State
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationMessages, setConversationMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [selectedConversationUser, setSelectedConversationUser] = useState<MessageUser | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [composeOpen, setComposeOpen] = useState(false);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [composeForm, setComposeForm] = useState({
    receiverId: '',
    subject: '',
    content: '',
    priority: 'NORMAL',
    isBroadcast: false,
  });
  const [mobileShowConversation, setMobileShowConversation] = useState(false);

  const conversationEndRef = useRef<HTMLDivElement>(null);
  const replyInputRef = useRef<HTMLInputElement>(null);

  // ─── Fetch messages ──────────────────────────────────
  const fetchMessages = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await apiFetch<Message[]>('/api/messages');
      setMessages(data);
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchConversation = useCallback(async (otherUserId: string) => {
    if (!token) return;
    try {
      const data = await apiFetch<Message[]>(`/api/messages?conversation=${otherUserId}`);
      setConversationMessages(data);
    } catch {
      // Silently fail
    }
  }, [token]);

  const fetchUsers = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiFetch<Array<{ id: string; name: string; role: string }>>('/api/users');
      setUsers(data.map(u => ({ id: u.id, name: u.name, role: u.role })));
    } catch {
      // Silently fail
    }
  }, [token]);

  useEffect(() => {
    fetchMessages();
    fetchUsers();
  }, [fetchMessages, fetchUsers]);

  // Scroll to bottom when conversation changes
  useEffect(() => {
    if (mobileShowConversation) {
      conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversationMessages, mobileShowConversation]);

  // ─── Computed ────────────────────────────────────────
  const unreadCount = useMemo(() =>
    messages.filter(m => m.senderId !== user?.id && m.status === 'SENT').length,
    [messages, user]
  );

  // Group messages by conversation partner (for inbox display)
  const inboxMessages = useMemo(() => {
    let filtered = messages;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(m =>
        m.sender.name.toLowerCase().includes(q) ||
        m.subject?.toLowerCase().includes(q) ||
        m.content.toLowerCase().includes(q)
      );
    }

    // Deduplicate: show only latest message per conversation
    const seen = new Set<string>();
    return filtered.filter(m => {
      const otherId = m.senderId === user?.id ? m.receiverId : m.senderId;
      const key = m.isBroadcast ? `broadcast-${m.id}` : `conv-${otherId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [messages, searchQuery, user]);

  // Get the "other person" for a conversation
  const getOtherPerson = useCallback((msg: Message): MessageUser | null => {
    if (msg.isBroadcast) return null;
    return msg.senderId === user?.id ? msg.receiver : msg.sender;
  }, [user]);

  // ─── Handlers ────────────────────────────────────────
  const handleMessageClick = async (msg: Message) => {
    if (msg.isBroadcast) {
      // For broadcast, show as read-only detail
      setSelectedMessage(msg);
      setSelectedConversationUser(null);
      setConversationMessages([msg]);
      setMobileShowConversation(true);
      return;
    }

    const otherPerson = getOtherPerson(msg);
    if (!otherPerson) return;

    setSelectedMessage(msg);
    setSelectedConversationUser(otherPerson);
    setMobileShowConversation(true);

    // Pre-fill reply subject
    if (msg.subject) {
      const isReply = msg.senderId !== user?.id;
      setReplyContent('');
    }

    await fetchConversation(otherPerson.id);
  };

  const handleBack = () => {
    setMobileShowConversation(false);
    setSelectedMessage(null);
    setSelectedConversationUser(null);
    setConversationMessages([]);
    fetchMessages();
  };

  const handleSend = async () => {
    if (!replyContent.trim() || !selectedConversationUser || sending) return;
    setSending(true);
    try {
      await apiPost('/api/messages', {
        receiverId: selectedConversationUser.id,
        subject: selectedMessage?.subject?.startsWith('Re:')
          ? selectedMessage.subject
          : `Re: ${selectedMessage?.subject || ''}`,
        content: replyContent.trim(),
        priority: 'NORMAL',
      });
      setReplyContent('');
      await fetchConversation(selectedConversationUser.id);
      fetchMessages();
    } catch {
      // Error handled silently
    } finally {
      setSending(false);
      replyInputRef.current?.focus();
    }
  };

  const handleCompose = async () => {
    if (!composeForm.content.trim() || sending) return;
    if (!composeForm.isBroadcast && !composeForm.receiverId) return;

    setSending(true);
    try {
      await apiPost('/api/messages', {
        receiverId: composeForm.isBroadcast ? undefined : composeForm.receiverId,
        subject: composeForm.subject || undefined,
        content: composeForm.content.trim(),
        priority: composeForm.priority,
        isBroadcast: composeForm.isBroadcast,
      });
      setComposeOpen(false);
      setComposeForm({ receiverId: '', subject: '', content: '', priority: 'NORMAL', isBroadcast: false });
      await fetchMessages();
    } catch {
      // Error silently
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!user) return null;

  // ─── Render ──────────────────────────────────────────
  return (
    <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] flex flex-col">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between mb-4"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/20">
            <MessageSquare className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              Messages
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-gradient-to-r from-rose-500 to-red-500 text-[11px] font-bold text-white shadow-sm"
                >
                  {unreadCount}
                </motion.span>
              )}
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {messages.length} message{messages.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <Button
          onClick={() => setComposeOpen(true)}
          className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-md shadow-emerald-500/20 gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <MessageSquarePlus className="h-4 w-4" />
          <span className="hidden sm:inline">Compose</span>
        </Button>
      </motion.div>

      {/* Main content */}
      <div className="flex-1 flex rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm min-h-0">
        {/* Left Panel - Inbox */}
        <motion.div
          className={cn(
            'w-full md:w-80 lg:w-96 flex flex-col border-r border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50',
            mobileShowConversation && 'hidden md:flex'
          )}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Search */}
          <div className="p-3 border-b border-gray-100 dark:border-gray-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search messages..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 h-9 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="h-3.5 w-3.5 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>
          </div>

          {/* Message list */}
          <ScrollArea className="flex-1">
            {loading ? (
              <InboxSkeleton />
            ) : inboxMessages.length === 0 ? (
              <motion.div
                className="flex flex-col items-center justify-center py-16 px-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="relative mb-4">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 flex items-center justify-center">
                    <Mail className="h-8 w-8 text-emerald-400 dark:text-emerald-500" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm">
                    <MessageSquare className="h-3.5 w-3.5 text-emerald-500" />
                  </div>
                </div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  No messages yet
                </h3>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 text-center">
                  {searchQuery ? 'No messages match your search' : 'Start a conversation with compose'}
                </p>
              </motion.div>
            ) : (
              <motion.div
                className="p-2 space-y-1"
                variants={staggerContainer}
                initial="initial"
                animate="animate"
              >
                <AnimatePresence mode="popLayout">
                  {inboxMessages.map((msg, idx) => {
                    const isOwn = msg.senderId === user.id;
                    const otherPerson = isOwn ? msg.receiver : msg.sender;
                    const priority = getPriorityConfig(msg.priority);
                    const isUnread = !isOwn && msg.status === 'SENT';
                    const isActive = selectedMessage?.id === msg.id;

                    return (
                      <motion.button
                        key={msg.id}
                        onClick={() => handleMessageClick(msg)}
                        className={cn(
                          'w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all duration-150 group',
                          isActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 ring-1 ring-emerald-200 dark:ring-emerald-800'
                            : 'hover:bg-gray-100 dark:hover:bg-gray-800/60',
                          isUnread && 'bg-white dark:bg-gray-800/40'
                        )}
                        variants={fadeInUp}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        whileTap={{ scale: 0.99 }}
                        layout
                      >
                        {/* Avatar */}
                        <div className="relative shrink-0">
                          {msg.isBroadcast ? (
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center shadow-sm">
                              <Megaphone className="h-4 w-4 text-white" />
                            </div>
                          ) : (
                            <div className={cn(
                              'h-10 w-10 rounded-full bg-gradient-to-br flex items-center justify-center shadow-sm text-white text-xs font-bold',
                              getAvatarColor(otherPerson?.id || msg.senderId)
                            )}>
                              {getInitials(otherPerson?.name || msg.sender.name)}
                            </div>
                          )}
                          {isUnread && (
                            <div className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-rose-500 border-2 border-white dark:border-gray-900" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className={cn(
                              'text-sm truncate',
                              isUnread
                                ? 'font-bold text-gray-900 dark:text-gray-100'
                                : 'font-medium text-gray-700 dark:text-gray-300'
                            )}>
                              {msg.isBroadcast ? 'Broadcast' : (otherPerson?.name || 'Unknown')}
                            </span>
                            {msg.isBroadcast && (
                              <Badge className="h-4 px-1.5 text-[9px] bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300 border-0">
                                <Megaphone className="h-2.5 w-2.5 mr-0.5" />
                                Broadcast
                              </Badge>
                            )}
                            <span className="text-[10px] text-gray-400 dark:text-gray-500 ml-auto shrink-0">
                              {getRelativeTime(msg.createdAt)}
                            </span>
                          </div>

                          {msg.subject && (
                            <p className={cn(
                              'text-xs truncate mb-0.5',
                              isUnread
                                ? 'font-semibold text-gray-800 dark:text-gray-200'
                                : 'font-medium text-gray-600 dark:text-gray-400'
                            )}>
                              {msg.subject}
                            </p>
                          )}

                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate leading-relaxed">
                            {msg.content}
                          </p>

                          {/* Bottom row: priority + sender role */}
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className={cn('h-1.5 w-1.5 rounded-full', priority.dot)} />
                            <span className={cn('text-[10px] px-1.5 py-0 rounded-full', priority.className)}>
                              {priority.label}
                            </span>
                            {otherPerson?.role && !msg.isBroadcast && (
                              <span className={cn('text-[9px] px-1.5 py-0 rounded-full', getRoleColor(otherPerson.role))}>
                                {getRoleLabel(otherPerson.role)}
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </ScrollArea>
        </motion.div>

        {/* Right Panel - Conversation / Detail */}
        <motion.div
          className={cn(
            'flex-1 flex flex-col bg-white dark:bg-gray-900 min-w-0',
            !mobileShowConversation && 'hidden md:flex'
          )}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          {selectedMessage && selectedConversationUser ? (
            <>
              {/* Conversation Header */}
              <div className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800">
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden h-8 w-8"
                  onClick={handleBack}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>

                <div className={cn(
                  'h-10 w-10 rounded-full bg-gradient-to-br flex items-center justify-center shadow-sm text-white text-sm font-bold',
                  getAvatarColor(selectedConversationUser.id)
                )}>
                  {getInitials(selectedConversationUser.name)}
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                    {selectedConversationUser.name}
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className={cn('text-[10px] px-1.5 py-0 rounded-full', getRoleColor(selectedConversationUser.role))}>
                      {getRoleLabel(selectedConversationUser.role)}
                    </span>
                    {selectedMessage.subject && (
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 truncate">
                        {selectedMessage.subject}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3 max-w-2xl mx-auto">
                  {selectedMessage.subject && (
                    <div className="flex justify-center mb-4">
                      <div className="px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 text-xs text-gray-600 dark:text-gray-400 font-medium">
                        {selectedMessage.subject}
                      </div>
                    </div>
                  )}

                  <AnimatePresence initial={false}>
                    {conversationMessages.map((msg, idx) => {
                      const isOwn = msg.senderId === user.id;
                      const priority = getPriorityConfig(msg.priority);
                      const showAvatar = idx === 0 || conversationMessages[idx - 1]?.senderId !== msg.senderId;

                      return (
                        <motion.div
                          key={msg.id}
                          className={cn('flex gap-2', isOwn ? 'justify-end' : 'justify-start')}
                          initial={{ opacity: 0, scale: 0.95, y: 8 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        >
                          {/* Avatar for received */}
                          {!isOwn && (
                            <div className="w-8 shrink-0">
                              {showAvatar && (
                                <div className={cn(
                                  'h-8 w-8 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-[10px] font-bold shadow-sm',
                                  getAvatarColor(msg.senderId)
                                )}>
                                  {getInitials(msg.sender.name)}
                                </div>
                              )}
                            </div>
                          )}

                          <div className={cn('max-w-[75%] sm:max-w-[65%]')}>
                            <motion.div
                              className={cn(
                                'px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                                isOwn
                                  ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-br-md shadow-sm shadow-emerald-500/20'
                                  : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-md'
                              )}
                              variants={messageBubble}
                              initial="initial"
                              animate="animate"
                            >
                              {msg.content}
                            </motion.div>
                            <div className={cn(
                              'flex items-center gap-2 mt-1 px-1',
                              isOwn ? 'justify-end' : 'justify-start'
                            )}>
                              <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                {formatTime(msg.createdAt)}
                              </span>
                              {msg.priority !== 'NORMAL' && (
                                <span className={cn('h-1.5 w-1.5 rounded-full', priority.dot)} />
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  <div ref={conversationEndRef} />
                </div>
              </ScrollArea>

              {/* Reply box */}
              <div className="p-4 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2 max-w-2xl mx-auto">
                  <Input
                    ref={replyInputRef}
                    placeholder="Type a message..."
                    value={replyContent}
                    onChange={e => setReplyContent(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm"
                  />
                  <Button
                    onClick={handleSend}
                    disabled={!replyContent.trim() || sending}
                    className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-md shadow-emerald-500/20 shrink-0"
                    size="icon"
                  >
                    {sending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </>
          ) : selectedMessage && selectedMessage.isBroadcast ? (
            <>
              {/* Broadcast Detail */}
              <div className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800">
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden h-8 w-8"
                  onClick={handleBack}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center shadow-sm">
                  <Megaphone className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Broadcast Message</h2>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{selectedMessage.sender.name}</span>
                </div>
                <Badge className={cn('ml-auto', getPriorityConfig(selectedMessage.priority).className)}>
                  {getPriorityConfig(selectedMessage.priority).label}
                </Badge>
              </div>
              <ScrollArea className="flex-1 p-4">
                <div className="max-w-2xl mx-auto">
                  <motion.div
                    className="px-6 py-4 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30 border border-violet-100 dark:border-violet-900/50"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {selectedMessage.subject && (
                      <h3 className="text-sm font-bold text-violet-900 dark:text-violet-200 mb-2">
                        {selectedMessage.subject}
                      </h3>
                    )}
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {selectedMessage.content}
                    </p>
                    <div className="flex items-center gap-3 mt-4 pt-3 border-t border-violet-100 dark:border-violet-900/50">
                      <div className={cn(
                        'h-7 w-7 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-[9px] font-bold',
                        getAvatarColor(selectedMessage.senderId)
                      )}>
                        {getInitials(selectedMessage.sender.name)}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                          {selectedMessage.sender.name}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3 text-gray-400" />
                          <span className="text-[10px] text-gray-400 dark:text-gray-500">
                            {getRelativeTime(selectedMessage.createdAt)} &middot; {formatTime(selectedMessage.createdAt)}
                          </span>
                        </div>
                      </div>
                      <Badge className="ml-auto text-[10px] bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300 border-0">
                        <Megaphone className="h-2.5 w-2.5 mr-1" />
                        Broadcast
                      </Badge>
                    </div>
                  </motion.div>
                </div>
              </ScrollArea>
            </>
          ) : (
            /* Empty state */
            <motion.div
              className="flex-1 flex flex-col items-center justify-center text-center px-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="relative mb-6">
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 flex items-center justify-center">
                  <MessageSquare className="h-10 w-10 text-emerald-300 dark:text-emerald-600" />
                </div>
                <motion.div
                  className="absolute -bottom-1 -right-1 h-10 w-10 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-800/40 dark:to-teal-800/40 flex items-center justify-center shadow-sm"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Send className="h-4 w-4 text-emerald-500" />
                </motion.div>
              </div>
              <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300">
                Select a conversation
              </h3>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1 max-w-xs">
                Choose a message from the inbox to view the conversation, or compose a new one.
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Compose Dialog */}
      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="sm:max-w-lg bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 shadow-sm">
                <MessageSquarePlus className="h-4 w-4 text-white" />
              </div>
              New Message
            </DialogTitle>
            <DialogDescription className="text-gray-500 dark:text-gray-400">
              Send a message to a user or broadcast to everyone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            {/* Broadcast toggle */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={composeForm.isBroadcast}
                  onChange={e => setComposeForm(f => ({ ...f, isBroadcast: e.target.checked }))}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
              </label>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                  {composeForm.isBroadcast ? 'Broadcast to All' : 'Direct Message'}
                </span>
              </div>
            </div>

            {/* Recipient select */}
            {!composeForm.isBroadcast && (
              <div className="space-y-2">
                <Label className="text-sm text-gray-700 dark:text-gray-300">To</Label>
                <Select
                  value={composeForm.receiverId}
                  onValueChange={v => setComposeForm(f => ({ ...f, receiverId: v }))}
                >
                  <SelectTrigger className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                    <SelectValue placeholder="Select recipient..." />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map(u => (
                      <SelectItem key={u.id} value={u.id}>
                        <div className="flex items-center gap-2">
                          <span className={cn('text-[10px] px-1.5 py-0 rounded-full', getRoleColor(u.role))}>
                            {getRoleLabel(u.role)}
                          </span>
                          {u.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Subject */}
            <div className="space-y-2">
              <Label className="text-sm text-gray-700 dark:text-gray-300">Subject</Label>
              <Input
                placeholder="Message subject (optional)"
                value={composeForm.subject}
                onChange={e => setComposeForm(f => ({ ...f, subject: e.target.value }))}
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
              />
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label className="text-sm text-gray-700 dark:text-gray-300">Priority</Label>
              <div className="flex gap-2">
                {(['NORMAL', 'IMPORTANT', 'URGENT'] as const).map(p => {
                  const config = getPriorityConfig(p);
                  const isActive = composeForm.priority === p;
                  return (
                    <button
                      key={p}
                      onClick={() => setComposeForm(f => ({ ...f, priority: p }))}
                      className={cn(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all border',
                        isActive
                          ? cn(config.className, 'ring-2 ring-offset-1 dark:ring-offset-gray-900 ring-current scale-105')
                          : 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      )}
                    >
                      <span className={cn('h-2 w-2 rounded-full', config.dot)} />
                      {config.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label className="text-sm text-gray-700 dark:text-gray-300">Message</Label>
              <Textarea
                placeholder="Write your message..."
                value={composeForm.content}
                onChange={e => setComposeForm(f => ({ ...f, content: e.target.value }))}
                rows={4}
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 resize-none"
              />
            </div>

            {/* Send button */}
            <Button
              onClick={handleCompose}
              disabled={!composeForm.content.trim() || (!composeForm.isBroadcast && !composeForm.receiverId) || sending}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-md shadow-emerald-500/20 gap-2"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send Message
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
