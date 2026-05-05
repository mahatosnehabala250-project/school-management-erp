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
  Filter,
  Check,
  CheckCheck,
  AlertTriangle,
  AlertCircle,
  Info,
  Inbox,
  Sparkles,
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

type PriorityFilter = 'ALL' | 'UNREAD' | 'URGENT' | 'IMPORTANT' | 'NORMAL';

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

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

function getPriorityConfig(priority: string) {
  switch (priority) {
    case 'URGENT':
      return {
        label: 'Urgent',
        className: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
        dot: 'bg-red-500',
        border: 'border-l-red-500',
        icon: AlertTriangle,
        ring: 'ring-red-500/20',
      };
    case 'IMPORTANT':
      return {
        label: 'Important',
        className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
        dot: 'bg-amber-500',
        border: 'border-l-amber-500',
        icon: AlertCircle,
        ring: 'ring-amber-500/20',
      };
    default:
      return {
        label: 'Normal',
        className: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
        dot: 'bg-gray-400',
        border: 'border-l-gray-300 dark:border-l-gray-700',
        icon: Info,
        ring: 'ring-gray-500/10',
      };
  }
}

function getPriorityFilterConfig(filter: PriorityFilter) {
  switch (filter) {
    case 'UNREAD':
      return { label: 'Unread', icon: Mail, dot: 'bg-rose-500', active: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 border-rose-200 dark:border-rose-800' };
    case 'URGENT':
      return { label: 'Urgent', icon: AlertTriangle, dot: 'bg-red-500', active: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border-red-200 dark:border-red-800' };
    case 'IMPORTANT':
      return { label: 'Important', icon: AlertCircle, dot: 'bg-amber-500', active: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800' };
    case 'NORMAL':
      return { label: 'Normal', icon: Info, dot: 'bg-gray-400', active: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700' };
    default:
      return { label: 'All', icon: Inbox, dot: 'bg-emerald-500', active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' };
  }
}

// ─── Animation variants ───────────────────────────────────
const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { type: 'spring' as const, stiffness: 300, damping: 24 },
};

const staggerContainer = {
  initial: {},
  animate: { transition: { staggerChildren: 0.06 } },
};

const messageBubble = {
  initial: { opacity: 0, scale: 0.9, y: 12 },
  animate: { opacity: 1, scale: 1, y: 0 },
  transition: { type: 'spring' as const, stiffness: 420, damping: 26 },
};

const slideInLeft = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  transition: { type: 'spring' as const, stiffness: 300, damping: 24 },
};

const slideInRight = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  transition: { type: 'spring' as const, stiffness: 300, damping: 24 },
};

// ─── Loading Skeleton ─────────────────────────────────────
function InboxSkeleton() {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.div
          key={i}
          className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-gray-800/30"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.06, duration: 0.3 }}
        >
          <Skeleton className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-12" />
            </div>
            <Skeleton className="h-3 w-3/4" />
            <div className="flex gap-2">
              <Skeleton className="h-4 w-14 rounded-full" />
              <Skeleton className="h-4 w-10 rounded-full" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Empty Inbox Illustration ─────────────────────────────
function EmptyInboxIllustration() {
  return (
    <div className="relative flex flex-col items-center">
      {/* Outer pulsing ring */}
      <motion.div
        className="absolute h-28 w-28 rounded-full border-2 border-dashed border-emerald-200 dark:border-emerald-800/40"
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      />
      {/* Middle ring */}
      <motion.div
        className="absolute h-24 w-24 rounded-full border border-emerald-100 dark:border-emerald-900/30"
        animate={{ rotate: -360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />
      {/* Inner circle */}
      <motion.div
        className="relative h-20 w-20 rounded-full bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 flex items-center justify-center shadow-sm"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
      >
        <Mail className="h-8 w-8 text-emerald-400 dark:text-emerald-500" />
      </motion.div>
      {/* Badge icon */}
      <motion.div
        className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-md border border-gray-100 dark:border-gray-700"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.3 }}
      >
        <MessageSquare className="h-4 w-4 text-emerald-500" />
      </motion.div>
    </div>
  );
}

// ─── Empty Conversation Illustration ──────────────────────
function EmptyConversationIllustration() {
  return (
    <div className="relative flex flex-col items-center">
      {/* Decorative dots */}
      {[
        { x: -40, y: -20, size: 4, color: 'bg-emerald-300 dark:bg-emerald-700' },
        { x: 35, y: -30, size: 3, color: 'bg-teal-300 dark:bg-teal-700' },
        { x: -30, y: 35, size: 3, color: 'bg-amber-300 dark:bg-amber-700' },
        { x: 40, y: 25, size: 4, color: 'bg-violet-300 dark:bg-violet-700' },
      ].map((dot, i) => (
        <motion.div
          key={i}
          className={cn('absolute rounded-full', dot.color)}
          style={{ left: dot.x, top: dot.y, width: dot.size, height: dot.size }}
          animate={{ opacity: [0.3, 0.8, 0.3], scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 3, repeat: Infinity, delay: i * 0.5, ease: 'easeInOut' }}
        />
      ))}
      {/* Main circle */}
      <motion.div
        className="relative h-24 w-24 rounded-full bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 flex items-center justify-center"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <MessageSquare className="h-10 w-10 text-emerald-300 dark:text-emerald-600" />
      </motion.div>
      {/* Floating action circle */}
      <motion.div
        className="absolute -bottom-1 -right-1 h-10 w-10 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-800/40 dark:to-teal-800/40 flex items-center justify-center shadow-sm"
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Send className="h-4 w-4 text-emerald-500" />
      </motion.div>
    </div>
  );
}

// ─── Date Separator ───────────────────────────────────────
function DateSeparator({ date }: { date: string }) {
  return (
    <motion.div
      className="flex items-center gap-3 my-4"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-gray-700 to-transparent" />
      <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider px-3 py-1 rounded-full bg-gray-50 dark:bg-gray-800/50">
        {date}
      </span>
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-gray-700 to-transparent" />
    </motion.div>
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
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('ALL');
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
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages, mobileShowConversation]);

  // ─── Computed ────────────────────────────────────────
  const unreadCount = useMemo(() =>
    messages.filter(m => m.senderId !== user?.id && m.status === 'SENT').length,
    [messages, user]
  );

  const urgentCount = useMemo(() =>
    messages.filter(m => m.priority === 'URGENT' && m.senderId !== user?.id).length,
    [messages, user]
  );

  // Group messages by conversation partner (for inbox display)
  const inboxMessages = useMemo(() => {
    let filtered = messages;

    // Priority filter
    if (priorityFilter === 'UNREAD') {
      filtered = filtered.filter(m => m.senderId !== user?.id && m.status === 'SENT');
    } else if (priorityFilter === 'URGENT') {
      filtered = filtered.filter(m => m.priority === 'URGENT');
    } else if (priorityFilter === 'IMPORTANT') {
      filtered = filtered.filter(m => m.priority === 'IMPORTANT');
    } else if (priorityFilter === 'NORMAL') {
      filtered = filtered.filter(m => m.priority === 'NORMAL');
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(m =>
        m.sender.name.toLowerCase().includes(q) ||
        m.receiver?.name.toLowerCase().includes(q) ||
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
  }, [messages, searchQuery, user, priorityFilter]);

  // Get the "other person" for a conversation
  const getOtherPerson = useCallback((msg: Message): MessageUser | null => {
    if (msg.isBroadcast) return null;
    return msg.senderId === user?.id ? msg.receiver : msg.sender;
  }, [user]);

  // Filter counts for priority filter pills
  const filterCounts = useMemo(() => {
    const base = messages;
    return {
      ALL: base.length,
      UNREAD: base.filter(m => m.senderId !== user?.id && m.status === 'SENT').length,
      URGENT: base.filter(m => m.priority === 'URGENT').length,
      IMPORTANT: base.filter(m => m.priority === 'IMPORTANT').length,
      NORMAL: base.filter(m => m.priority === 'NORMAL').length,
    };
  }, [messages, user]);

  // ─── Handlers ────────────────────────────────────────
  const handleMessageClick = async (msg: Message) => {
    if (msg.isBroadcast) {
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
    setReplyContent('');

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
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25">
            <MessageSquare className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              Messages
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-gradient-to-r from-rose-500 to-red-500 text-[11px] font-bold text-white shadow-sm shadow-rose-500/30"
                >
                  {unreadCount}
                </motion.span>
              )}
              {urgentCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20, delay: 0.1 }}
                  className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-[11px] font-bold text-white shadow-sm shadow-red-500/30"
                >
                  {urgentCount}!
                </motion.span>
              )}
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {messages.length} message{messages.length !== 1 ? 's' : ''}
              </span>
              {!loading && unreadCount > 0 && (
                <>
                  <span className="text-gray-300 dark:text-gray-600">·</span>
                  <span className="text-xs text-rose-500 dark:text-rose-400 font-medium">
                    {unreadCount} unread
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Button
            onClick={() => setComposeOpen(true)}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25 gap-2 transition-shadow hover:shadow-xl hover:shadow-emerald-500/30"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span className="hidden sm:inline">Compose</span>
          </Button>
        </motion.div>
      </motion.div>

      {/* Main content */}
      <div className="flex-1 flex rounded-xl overflow-hidden border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm min-h-0">
        {/* Left Panel - Inbox */}
        <motion.div
          className={cn(
            'w-full md:w-80 lg:w-96 flex flex-col border-r border-gray-200/80 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/50',
            mobileShowConversation && 'hidden md:flex'
          )}
          variants={slideInLeft}
          initial="initial"
          animate="animate"
        >
          {/* Search + Filter */}
          <div className="p-3 border-b border-gray-100 dark:border-gray-800 space-y-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search messages..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 h-9 bg-white dark:bg-gray-800/80 border-gray-200 dark:border-gray-700 text-sm focus:ring-emerald-500/20 focus:border-emerald-400 dark:focus:border-emerald-600 transition-colors"
              />
              {searchQuery && (
                <motion.button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileTap={{ scale: 0.85 }}
                >
                  <X className="h-3.5 w-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                </motion.button>
              )}
            </div>
            {/* Priority filter pills */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {(['ALL', 'UNREAD', 'URGENT', 'IMPORTANT', 'NORMAL'] as PriorityFilter[]).map((filter) => {
                const config = getPriorityFilterConfig(filter);
                const isActive = priorityFilter === filter;
                const Icon = config.icon;
                const count = filterCounts[filter];

                return (
                  <motion.button
                    key={filter}
                    onClick={() => setPriorityFilter(filter)}
                    className={cn(
                      'flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap border transition-all duration-200',
                      isActive
                        ? cn(config.active, 'shadow-sm')
                        : 'bg-white dark:bg-gray-800/60 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-700 dark:hover:text-gray-300'
                    )}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon className="h-2.5 w-2.5" />
                    {config.label}
                    {count > 0 && (
                      <span className={cn(
                        'ml-0.5 h-4 min-w-[14px] flex items-center justify-center rounded-full text-[9px] font-bold px-1',
                        isActive ? 'bg-white/60 dark:bg-black/20' : 'bg-gray-100 dark:bg-gray-700'
                      )}>
                        {count}
                      </span>
                    )}
                  </motion.button>
                );
              })}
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
                transition={{ delay: 0.2 }}
              >
                <EmptyInboxIllustration />
                <motion.h3
                  className="text-sm font-semibold text-gray-700 dark:text-gray-300 mt-5"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {searchQuery || priorityFilter !== 'ALL' ? 'No matches found' : 'No messages yet'}
                </motion.h3>
                <motion.p
                  className="text-xs text-gray-400 dark:text-gray-500 mt-1.5 text-center max-w-[200px]"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  {searchQuery || priorityFilter !== 'ALL'
                    ? 'Try adjusting your search or filters'
                    : 'Start a conversation by composing a new message'}
                </motion.p>
                {searchQuery || priorityFilter !== 'ALL' ? (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setSearchQuery(''); setPriorityFilter('ALL'); }}
                      className="mt-3 text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 gap-1.5"
                    >
                      <Filter className="h-3 w-3" />
                      Clear filters
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Button
                      size="sm"
                      onClick={() => setComposeOpen(true)}
                      className="mt-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs shadow-sm shadow-emerald-500/20 gap-1.5"
                    >
                      <MessageSquarePlus className="h-3 w-3" />
                      Compose
                    </Button>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div
                className="p-2 space-y-0.5"
                variants={staggerContainer}
                initial="initial"
                animate="animate"
              >
                <AnimatePresence mode="popLayout">
                  {inboxMessages.map((msg) => {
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
                          'w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all duration-200 group relative overflow-hidden',
                          isActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 ring-1 ring-emerald-200/80 dark:ring-emerald-800/60'
                            : 'hover:bg-white dark:hover:bg-gray-800/40',
                          isUnread && !isActive && 'bg-white dark:bg-gray-800/30',
                        )}
                        variants={fadeInUp}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        whileTap={{ scale: 0.98 }}
                        layout
                      >
                        {/* Unread left accent bar */}
                        {isUnread && (
                          <motion.div
                            className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-gradient-to-b from-emerald-400 to-teal-500"
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                            style={{ originY: 0 }}
                          />
                        )}

                        {/* Avatar */}
                        <div className="relative shrink-0">
                          {msg.isBroadcast ? (
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center shadow-sm shadow-violet-500/20">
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
                            <motion.div
                              className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-rose-500 border-2 border-white dark:border-gray-900"
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                            />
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
                              <Badge className="h-4 px-1.5 text-[9px] bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300 border-0 shrink-0">
                                <Megaphone className="h-2.5 w-2.5 mr-0.5" />
                                Broadcast
                              </Badge>
                            )}
                            <span className="text-[10px] text-gray-400 dark:text-gray-500 ml-auto shrink-0 flex items-center gap-1">
                              {isOwn && msg.status === 'READ' && (
                                <CheckCheck className="h-3 w-3 text-emerald-500" />
                              )}
                              {isOwn && msg.status === 'SENT' && (
                                <Check className="h-3 w-3 text-gray-400" />
                              )}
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

                          <p className={cn(
                            'text-xs truncate leading-relaxed',
                            isUnread
                              ? 'text-gray-700 dark:text-gray-300'
                              : 'text-gray-500 dark:text-gray-400'
                          )}>
                            {msg.content}
                          </p>

                          {/* Bottom row: priority + sender role */}
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', priority.dot)} />
                            <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', priority.className)}>
                              {priority.label}
                            </span>
                            {otherPerson?.role && !msg.isBroadcast && (
                              <span className={cn('text-[9px] px-1.5 py-0.5 rounded-full font-medium', getRoleColor(otherPerson.role))}>
                                {getRoleLabel(otherPerson.role)}
                              </span>
                            )}
                            {isUnread && (
                              <span className="ml-auto text-[9px] font-bold text-rose-500 dark:text-rose-400 uppercase tracking-wider">
                                New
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

          {/* Inbox footer stats */}
          {!loading && messages.length > 0 && (
            <div className="px-4 py-2.5 border-t border-gray-100 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-900/80">
              <div className="flex items-center justify-between text-[10px] text-gray-400 dark:text-gray-500">
                <span>
                  {inboxMessages.length} conversation{inboxMessages.length !== 1 ? 's' : ''}
                  {searchQuery && ' found'}
                </span>
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-1 text-rose-500 dark:text-rose-400 font-medium"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    {unreadCount} unread
                  </motion.span>
                )}
              </div>
            </div>
          )}
        </motion.div>

        {/* Right Panel - Conversation / Detail */}
        <motion.div
          className={cn(
            'flex-1 flex flex-col bg-white dark:bg-gray-950 min-w-0',
            !mobileShowConversation && 'hidden md:flex'
          )}
          variants={slideInRight}
          initial="initial"
          animate="animate"
        >
          {selectedMessage && selectedConversationUser ? (
            <>
              {/* Conversation Header */}
              <motion.div
                className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-white to-gray-50/50 dark:from-gray-950 dark:to-gray-900/30"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden h-8 w-8 text-gray-500"
                  onClick={handleBack}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>

                <div className="relative">
                  <div className={cn(
                    'h-10 w-10 rounded-full bg-gradient-to-br flex items-center justify-center shadow-sm text-white text-sm font-bold',
                    getAvatarColor(selectedConversationUser.id)
                  )}>
                    {getInitials(selectedConversationUser.name)}
                  </div>
                  <motion.div
                    className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white dark:border-gray-950"
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                    {selectedConversationUser.name}
                  </h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Online
                    </span>
                    <span className="text-gray-300 dark:text-gray-600">·</span>
                    <span className={cn('text-[10px] px-1.5 py-0 rounded-full', getRoleColor(selectedConversationUser.role))}>
                      {getRoleLabel(selectedConversationUser.role)}
                    </span>
                  </div>
                </div>

                {selectedMessage.subject && (
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-[10px] text-gray-500 dark:text-gray-400 max-w-[200px]">
                    <Sparkles className="h-3 w-3 text-amber-400 shrink-0" />
                    <span className="truncate">{selectedMessage.subject}</span>
                  </div>
                )}
              </motion.div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-1 max-w-2xl mx-auto">
                  {selectedMessage.subject && (
                    <motion.div
                      className="flex justify-center mb-4"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-800/50 text-[11px] text-gray-500 dark:text-gray-400 font-semibold flex items-center gap-1.5 shadow-sm">
                        <Sparkles className="h-3 w-3 text-amber-400" />
                        {selectedMessage.subject}
                      </div>
                    </motion.div>
                  )}

                  <AnimatePresence initial={false}>
                    {conversationMessages.map((msg, idx) => {
                      const isOwn = msg.senderId === user.id;
                      const priority = getPriorityConfig(msg.priority);
                      const showAvatar = idx === 0 || conversationMessages[idx - 1]?.senderId !== msg.senderId;
                      const showDateSeparator = idx === 0 ||
                        formatDate(conversationMessages[idx - 1]?.createdAt || '') !== formatDate(msg.createdAt);

                      return (
                        <div key={msg.id}>
                          {showDateSeparator && (
                            <DateSeparator date={formatDate(msg.createdAt)} />
                          )}
                          <motion.div
                            className={cn('flex gap-2.5', isOwn ? 'justify-end' : 'justify-start')}
                            variants={messageBubble}
                            initial="initial"
                            animate="animate"
                          >
                            {/* Avatar for received */}
                            {!isOwn && (
                              <div className="w-8 shrink-0 flex items-end">
                                {showAvatar ? (
                                  <motion.div
                                    className={cn(
                                      'h-8 w-8 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-[10px] font-bold shadow-sm',
                                      getAvatarColor(msg.senderId)
                                    )}
                                    initial={{ scale: 0.6 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 400 }}
                                  >
                                    {getInitials(msg.sender.name)}
                                  </motion.div>
                                ) : (
                                  <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600 mb-2" />
                                )}
                              </div>
                            )}

                            <div className={cn('max-w-[75%] sm:max-w-[65%]')}>
                              <motion.div
                                className={cn(
                                  'px-4 py-2.5 rounded-2xl text-sm leading-relaxed relative overflow-hidden',
                                  isOwn
                                    ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-br-md shadow-md shadow-emerald-500/20'
                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-md border border-gray-200/50 dark:border-gray-700/50',
                                  msg.priority === 'URGENT' && 'border-l-[3px] border-l-red-400 dark:border-l-red-500',
                                  msg.priority === 'IMPORTANT' && !isOwn && 'border-l-[3px] border-l-amber-400 dark:border-l-amber-500',
                                  isOwn && msg.priority !== 'NORMAL' && 'shadow-lg',
                                )}
                                whileHover={{ y: -1 }}
                                transition={{ duration: 0.15 }}
                              >
                                {msg.content}
                              </motion.div>
                              <div className={cn(
                                'flex items-center gap-1.5 mt-1 px-1',
                                isOwn ? 'justify-end' : 'justify-start'
                              )}>
                                {msg.priority !== 'NORMAL' && (
                                  <span className={cn('h-1.5 w-1.5 rounded-full', priority.dot)} />
                                )}
                                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                  {formatTime(msg.createdAt)}
                                </span>
                                {isOwn && (
                                  msg.status === 'READ'
                                    ? <CheckCheck className="h-3 w-3 text-emerald-500" />
                                    : <Check className="h-3 w-3 text-gray-400 dark:text-gray-500" />
                                )}
                              </div>
                            </div>
                          </motion.div>
                        </div>
                      );
                    })}
                  </AnimatePresence>
                  <div ref={conversationEndRef} />
                </div>
              </ScrollArea>

              {/* Reply box */}
              <motion.div
                className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gradient-to-t from-white to-gray-50/30 dark:from-gray-950 dark:to-gray-900/20"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="flex items-center gap-2 max-w-2xl mx-auto">
                  <div className="flex-1 relative">
                    <Input
                      ref={replyInputRef}
                      placeholder="Type a message..."
                      value={replyContent}
                      onChange={e => setReplyContent(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="flex-1 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm focus:ring-emerald-500/20 focus:border-emerald-400 dark:focus:border-emerald-600 transition-colors pr-10"
                    />
                    {replyContent.length > 0 && (
                      <motion.span
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 dark:text-gray-500"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        {replyContent.length}
                      </motion.span>
                    )}
                  </div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={handleSend}
                      disabled={!replyContent.trim() || sending}
                      className={cn(
                        'bg-gradient-to-r text-white shadow-lg shrink-0 transition-all',
                        replyContent.trim()
                          ? 'from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-emerald-500/25'
                          : 'from-gray-400 to-gray-500 shadow-gray-400/20 cursor-not-allowed'
                      )}
                      size="icon"
                    >
                      {sending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </motion.div>
                </div>
              </motion.div>
            </>
          ) : selectedMessage && selectedMessage.isBroadcast ? (
            <>
              {/* Broadcast Detail */}
              <motion.div
                className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-violet-50/50 to-white dark:from-violet-950/10 dark:to-gray-950"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden h-8 w-8 text-gray-500"
                  onClick={handleBack}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center shadow-sm shadow-violet-500/20">
                  <Megaphone className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Broadcast Message</h2>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{selectedMessage.sender.name}</span>
                </div>
                <Badge className={cn(getPriorityConfig(selectedMessage.priority).className, 'text-[10px]')}>
                  {getPriorityConfig(selectedMessage.priority).label}
                </Badge>
              </motion.div>
              <ScrollArea className="flex-1 p-4">
                <div className="max-w-2xl mx-auto">
                  <motion.div
                    className="px-6 py-5 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30 border border-violet-100 dark:border-violet-900/50 shadow-sm"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  >
                    {selectedMessage.subject && (
                      <h3 className="text-sm font-bold text-violet-900 dark:text-violet-200 mb-3">
                        {selectedMessage.subject}
                      </h3>
                    )}
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {selectedMessage.content}
                    </p>
                    <div className="flex items-center gap-3 mt-5 pt-4 border-t border-violet-100 dark:border-violet-900/50">
                      <div className={cn(
                        'h-8 w-8 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-[9px] font-bold shadow-sm',
                        getAvatarColor(selectedMessage.senderId)
                      )}>
                        {getInitials(selectedMessage.sender.name)}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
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
              <EmptyConversationIllustration />
              <motion.h3
                className="text-base font-semibold text-gray-700 dark:text-gray-300 mt-6"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                Select a conversation
              </motion.h3>
              <motion.p
                className="text-sm text-gray-400 dark:text-gray-500 mt-1.5 max-w-[280px] leading-relaxed"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                Choose a message from the inbox to view the conversation, or compose a new one to get started.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <Button
                  onClick={() => setComposeOpen(true)}
                  className="mt-5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25 gap-2 text-sm"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  New Conversation
                </Button>
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Compose Dialog */}
      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="sm:max-w-lg bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 overflow-hidden">
          {/* Gradient header strip */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500" />
          <DialogHeader className="pt-1">
            <DialogTitle className="flex items-center gap-2.5 text-gray-900 dark:text-gray-100">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/20">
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
            <motion.div
              className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
              variants={fadeInUp}
              initial="initial"
              animate="animate"
            >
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
                {composeForm.isBroadcast ? (
                  <Megaphone className="h-4 w-4 text-violet-500" />
                ) : (
                  <Users className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                )}
                <span className={cn(
                  'text-sm font-medium',
                  composeForm.isBroadcast
                    ? 'text-violet-700 dark:text-violet-300'
                    : 'text-gray-700 dark:text-gray-300'
                )}>
                  {composeForm.isBroadcast ? 'Broadcast to All' : 'Direct Message'}
                </span>
              </div>
            </motion.div>

            {/* Recipient select */}
            <AnimatePresence>
              {!composeForm.isBroadcast && (
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Label className="text-sm text-gray-700 dark:text-gray-300 font-medium">To</Label>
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
                </motion.div>
              )}
            </AnimatePresence>

            {/* Subject */}
            <motion.div
              className="space-y-2"
              variants={fadeInUp}
              initial="initial"
              animate="animate"
            >
              <Label className="text-sm text-gray-700 dark:text-gray-300 font-medium">Subject</Label>
              <Input
                placeholder="Message subject (optional)"
                value={composeForm.subject}
                onChange={e => setComposeForm(f => ({ ...f, subject: e.target.value }))}
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:ring-emerald-500/20 focus:border-emerald-400"
              />
            </motion.div>

            {/* Priority */}
            <motion.div
              className="space-y-2"
              variants={fadeInUp}
              initial="initial"
              animate="animate"
            >
              <Label className="text-sm text-gray-700 dark:text-gray-300 font-medium">Priority</Label>
              <div className="flex gap-2">
                {(['NORMAL', 'IMPORTANT', 'URGENT'] as const).map(p => {
                  const config = getPriorityConfig(p);
                  const isActive = composeForm.priority === p;
                  const PriorityIcon = config.icon;
                  return (
                    <motion.button
                      key={p}
                      onClick={() => setComposeForm(f => ({ ...f, priority: p }))}
                      className={cn(
                        'flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all border',
                        isActive
                          ? cn(config.className, 'ring-2 ring-offset-1 dark:ring-offset-gray-900 ring-current shadow-sm')
                          : 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      )}
                      whileTap={{ scale: 0.96 }}
                    >
                      <PriorityIcon className="h-3 w-3" />
                      <span className={cn('h-2 w-2 rounded-full', isActive ? config.dot : 'bg-gray-400')} />
                      {config.label}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* Content */}
            <motion.div
              className="space-y-2"
              variants={fadeInUp}
              initial="initial"
              animate="animate"
            >
              <Label className="text-sm text-gray-700 dark:text-gray-300 font-medium">Message</Label>
              <Textarea
                placeholder="Write your message..."
                value={composeForm.content}
                onChange={e => setComposeForm(f => ({ ...f, content: e.target.value }))}
                rows={4}
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 resize-none focus:ring-emerald-500/20 focus:border-emerald-400"
              />
            </motion.div>

            {/* Send button */}
            <motion.div
              variants={fadeInUp}
              initial="initial"
              animate="animate"
            >
              <Button
                onClick={handleCompose}
                disabled={!composeForm.content.trim() || (!composeForm.isBroadcast && !composeForm.receiverId) || sending}
                className={cn(
                  'w-full gap-2 transition-all text-white',
                  composeForm.content.trim() && (composeForm.isBroadcast || composeForm.receiverId)
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/25'
                    : 'bg-gray-300 dark:bg-gray-700 shadow-none cursor-not-allowed'
                )}
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Send Message
              </Button>
            </motion.div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
