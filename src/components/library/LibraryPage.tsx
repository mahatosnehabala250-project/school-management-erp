'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/store';
import {
  BookOpenCheck,
  Plus,
  Search,
  X,
  BookMarked,
  Calendar,
  User,
  AlertTriangle,
  RotateCcw,
  IndianRupee,
  CheckCircle2,
  BookOpen,
  Layers,
  Hash,
  Clock,
  BookX,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// ─── Category Colors ────────────────────────────────────────
const categoryConfig: Record<string, {
  bg: string;
  gradient: string;
  badge: string;
  light: string;
  darkLight: string;
  icon: string;
  label: string;
  ring: string;
  bar: string;
  barBg: string;
}> = {
  FICTION: {
    bg: 'bg-violet-100 dark:bg-violet-950/50',
    gradient: 'from-violet-500 to-purple-600',
    badge: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
    light: 'bg-violet-50 dark:bg-violet-950/30',
    darkLight: 'dark:bg-violet-950/30',
    icon: '📖',
    label: 'Fiction',
    ring: 'ring-violet-500/20',
    bar: 'bg-gradient-to-r from-violet-500 to-purple-500',
    barBg: 'bg-violet-100 dark:bg-violet-900/50',
  },
  NON_FICTION: {
    bg: 'bg-teal-100 dark:bg-teal-950/50',
    gradient: 'from-teal-500 to-emerald-600',
    badge: 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300',
    light: 'bg-teal-50 dark:bg-teal-950/30',
    darkLight: 'dark:bg-teal-950/30',
    icon: '📚',
    label: 'Non-Fiction',
    ring: 'ring-teal-500/20',
    bar: 'bg-gradient-to-r from-teal-500 to-emerald-500',
    barBg: 'bg-teal-100 dark:bg-teal-900/50',
  },
  REFERENCE: {
    bg: 'bg-amber-100 dark:bg-amber-950/50',
    gradient: 'from-amber-500 to-orange-600',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    light: 'bg-amber-50 dark:bg-amber-950/30',
    darkLight: 'dark:bg-amber-950/30',
    icon: '📋',
    label: 'Reference',
    ring: 'ring-amber-500/20',
    bar: 'bg-gradient-to-r from-amber-500 to-orange-500',
    barBg: 'bg-amber-100 dark:bg-amber-900/50',
  },
  TEXTBOOK: {
    bg: 'bg-emerald-100 dark:bg-emerald-950/50',
    gradient: 'from-emerald-500 to-teal-600',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    light: 'bg-emerald-50 dark:bg-emerald-950/30',
    darkLight: 'dark:bg-emerald-950/30',
    icon: '📗',
    label: 'Textbook',
    ring: 'ring-emerald-500/20',
    bar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    barBg: 'bg-emerald-100 dark:bg-emerald-900/50',
  },
  MAGAZINE: {
    bg: 'bg-rose-100 dark:bg-rose-950/50',
    gradient: 'from-rose-500 to-pink-600',
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    light: 'bg-rose-50 dark:bg-rose-950/30',
    darkLight: 'dark:bg-rose-950/30',
    icon: '📰',
    label: 'Magazine',
    ring: 'ring-rose-500/20',
    bar: 'bg-gradient-to-r from-rose-500 to-pink-500',
    barBg: 'bg-rose-100 dark:bg-rose-900/50',
  },
};

const categories = ['ALL', 'FICTION', 'NON_FICTION', 'REFERENCE', 'TEXTBOOK', 'MAGAZINE'];

// ─── Animation Variants ─────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } },
};

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

// ─── Availability Bar ───────────────────────────────────────
function AvailabilityBar({ available, total }: { available: number; total: number }) {
  const percentage = total > 0 ? (available / total) * 100 : 0;
  const isEmpty = available === 0;
  const isLow = available > 0 && available <= total * 0.3;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {isEmpty ? (
            <BookX className="h-3.5 w-3.5 text-red-500" />
          ) : isLow ? (
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          )}
          <span className={cn(
            'text-xs font-medium',
            isEmpty
              ? 'text-red-600 dark:text-red-400'
              : isLow
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400',
          )}>
            {available} of {total} available
          </span>
        </div>
        <span className="text-[11px] text-gray-400 dark:text-gray-500">
          {Math.round(percentage)}%
        </span>
      </div>
      <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={cn(
            'h-full rounded-full',
            isEmpty
              ? 'bg-red-400'
              : isLow
                ? 'bg-amber-400'
                : 'bg-emerald-400',
          )}
        />
      </div>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────
export default function LibraryPage() {
  const { user } = useStore();
  const [books, setBooks] = useState<any[]>([]);
  const [myBooks, setMyBooks] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState('catalog');
  const [issueDialogOpen, setIssueDialogOpen] = useState(false);
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState('');
  const [returnIssueId, setReturnIssueId] = useState('');
  const [addBookDialogOpen, setAddBookDialogOpen] = useState(false);

  // Form states
  const [issueForm, setIssueForm] = useState({ studentId: '', dueDate: '' });
  const [bookForm, setBookForm] = useState({ title: '', author: '', isbn: '', category: 'FICTION', totalCopies: '1', shelfLocation: '', publisher: '', publishedYear: '' });

  const fetchBooks = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const [booksRes, myBooksRes, studentsRes] = await Promise.all([
        fetch(`/api/library${searchTerm ? `?search=${searchTerm}` : ''}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/library/my-books', { headers: { Authorization: `Bearer ${token}` } }),
        user?.role === 'ADMIN' ? fetch('/api/students', { headers: { Authorization: `Bearer ${token}` } }) : Promise.resolve(null),
      ]);

      if (booksRes.ok) setBooks(await booksRes.json());
      if (myBooksRes.ok) setMyBooks(await myBooksRes.json());
      if (studentsRes?.ok) setStudents(await studentsRes.json());
    } catch (err) {
      console.error('Fetch library error:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, user?.role]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const filteredBooks = books.filter(b =>
    categoryFilter === 'ALL' || b.category === categoryFilter
  );

  const issueBook = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/library/issue', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...issueForm, bookId: selectedBookId }),
      });
      if (res.ok) {
        setIssueDialogOpen(false);
        setIssueForm({ studentId: '', dueDate: '' });
        setSelectedBookId('');
        setLoading(true);
        fetchBooks();
      }
    } catch (err) {
      console.error('Issue book error:', err);
    }
  };

  const returnBook = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/library/return/${returnIssueId}?XTransformPort=3000`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        setReturnDialogOpen(false);
        setReturnIssueId('');
        setLoading(true);
        fetchBooks();
      }
    } catch (err) {
      console.error('Return book error:', err);
    }
  };

  const addBook = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/library', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(bookForm),
      });
      if (res.ok) {
        setAddBookDialogOpen(false);
        setBookForm({ title: '', author: '', isbn: '', category: 'FICTION', totalCopies: '1', shelfLocation: '', publisher: '', publishedYear: '' });
        setLoading(true);
        fetchBooks();
      }
    } catch (err) {
      console.error('Add book error:', err);
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const daysUntilDue = (dateStr: string) => {
    const now = new Date();
    const due = new Date(dateStr);
    return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  const activeMyBooks = myBooks.filter((b: any) => b.status === 'ISSUED' || b.status === 'OVERDUE');
  const overdueCount = myBooks.filter((b: any) => b.status === 'OVERDUE').length;
  const totalAvailable = books.reduce((a: number, b: any) => a + b.availableCopies, 0);
  const totalCopies = books.reduce((a: number, b: any) => a + b.totalCopies, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20">
            <BookOpenCheck className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Library</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{books.length} books • {totalAvailable}/{totalCopies} available</p>
          </div>
        </div>

        {user?.role === 'ADMIN' && (
          <Dialog open={addBookDialogOpen} onOpenChange={setAddBookDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/20">
                <Plus className="h-4 w-4 mr-2" />
                Add Book
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-emerald-500" /> Add New Book</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input value={bookForm.title} onChange={(e) => setBookForm(f => ({ ...f, title: e.target.value }))} placeholder="Book title" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Author</Label>
                    <Input value={bookForm.author} onChange={(e) => setBookForm(f => ({ ...f, author: e.target.value }))} placeholder="Author name" />
                  </div>
                  <div>
                    <Label>ISBN</Label>
                    <Input value={bookForm.isbn} onChange={(e) => setBookForm(f => ({ ...f, isbn: e.target.value }))} placeholder="978-..." />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Category</Label>
                    <Select value={bookForm.category} onValueChange={(v) => setBookForm(f => ({ ...f, category: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FICTION">📖 Fiction</SelectItem>
                        <SelectItem value="NON_FICTION">📚 Non-Fiction</SelectItem>
                        <SelectItem value="REFERENCE">📋 Reference</SelectItem>
                        <SelectItem value="TEXTBOOK">📗 Textbook</SelectItem>
                        <SelectItem value="MAGAZINE">📰 Magazine</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Total Copies</Label>
                    <Input type="number" value={bookForm.totalCopies} onChange={(e) => setBookForm(f => ({ ...f, totalCopies: e.target.value }))} placeholder="1" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Publisher</Label>
                    <Input value={bookForm.publisher} onChange={(e) => setBookForm(f => ({ ...f, publisher: e.target.value }))} placeholder="Publisher" />
                  </div>
                  <div>
                    <Label>Year</Label>
                    <Input type="number" value={bookForm.publishedYear} onChange={(e) => setBookForm(f => ({ ...f, publishedYear: e.target.value }))} placeholder="2024" />
                  </div>
                </div>
                <div>
                  <Label>Shelf Location</Label>
                  <Input value={bookForm.shelfLocation} onChange={(e) => setBookForm(f => ({ ...f, shelfLocation: e.target.value }))} placeholder="e.g. A1-3" />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                <Button onClick={addBook} disabled={!bookForm.title || !bookForm.author} className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600">
                  Add Book
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </motion.div>

      {/* Summary Stats */}
      {books.length > 0 && !loading && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3.5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/50">
                <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Books</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{books.length}</p>
              </div>
            </div>
          </motion.div>
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3.5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-950/50">
                <BookMarked className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Issued</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{activeMyBooks.length}</p>
              </div>
            </div>
          </motion.div>
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3.5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950/50">
                <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Overdue</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{overdueCount}</p>
              </div>
            </div>
          </motion.div>
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3.5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-950/50">
                <CheckCircle2 className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Available</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{totalAvailable}</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Tabs: Catalog / My Books / Issued */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-gray-100 dark:bg-gray-900 h-10 p-1">
            <TabsTrigger value="catalog" className="data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-gray-800 text-sm px-4">
              <BookOpen className="h-4 w-4 mr-1.5" />
              Catalog
            </TabsTrigger>
            {(user?.role === 'STUDENT' || user?.role === 'PARENT' || user?.role === 'ADMIN') && (
              <TabsTrigger value="mybooks" className="data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-gray-800 text-sm px-4">
                <BookMarked className="h-4 w-4 mr-1.5" />
                My Books
                {activeMyBooks.length > 0 && (
                  <Badge className="ml-1.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] h-5 min-w-[20px]">
                    {activeMyBooks.length}
                  </Badge>
                )}
              </TabsTrigger>
            )}
            {user?.role === 'ADMIN' && (
              <TabsTrigger value="issued" className="data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-gray-800 text-sm px-4">
                <Layers className="h-4 w-4 mr-1.5" />
                Issued
                {activeMyBooks.length > 0 && (
                  <Badge className="ml-1.5 bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 text-[10px] h-5 min-w-[20px]">
                    {activeMyBooks.length}
                  </Badge>
                )}
              </TabsTrigger>
            )}
          </TabsList>
        </Tabs>
      </motion.div>

      {/* ─── Catalog Tab ──────────────────────────────────── */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {/* Search */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search books by title, author, or ISBN..."
                className={cn(
                  'pl-10 pr-10 h-11 rounded-xl bg-white dark:bg-gray-900',
                  'border-gray-200 dark:border-gray-800',
                  'focus:border-emerald-300 dark:focus:border-emerald-700 focus:ring-emerald-500/20',
                )}
              />
              {searchTerm && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <X className="h-4 w-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* Category pills */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
          >
            {categories.map(cat => {
              const color = categoryConfig[cat];
              return (
                <motion.button
                  key={cat}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    'flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border shrink-0',
                    categoryFilter === cat
                      ? cat === 'ALL'
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800 shadow-sm'
                        : `${color.bg} ${color.badge} border-current/10 shadow-sm`
                      : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-400 dark:hover:border-gray-700'
                  )}
                >
                  {cat !== 'ALL' && <span className="text-base">{color.icon}</span>}
                  {cat === 'ALL' ? '📖 All' : color.label}
                  {cat !== 'ALL' && (
                    <span className="text-[11px] opacity-60 ml-0.5">
                      ({books.filter((b: any) => b.category === cat).length})
                    </span>
                  )}
                </motion.button>
              );
            })}
          </motion.div>

          {/* Loading Skeletons */}
          {loading ? (
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-72 w-full rounded-xl" />
              ))}
            </div>
          ) : filteredBooks.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
              <div className="relative mx-auto flex h-28 w-28 items-center justify-center mb-6">
                <div className="absolute inset-0 rounded-full bg-emerald-50 dark:bg-emerald-950/20 animate-pulse" />
                <div className="absolute inset-3 rounded-full bg-emerald-100 dark:bg-emerald-950/40" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-purple-500 shadow-lg shadow-violet-500/20">
                  <BookOpenCheck className="h-8 w-8 text-white" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                {searchTerm || categoryFilter !== 'ALL' ? 'No Books Found' : 'Library is Empty'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                {searchTerm || categoryFilter !== 'ALL'
                  ? 'Try adjusting your search or filters'
                  : 'Add your first book to start building the library collection.'}
              </p>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {filteredBooks.map((book) => {
                const cat = categoryConfig[book.category] || categoryConfig.FICTION;
                const isAvailable = book.availableCopies > 0;
                const isLowStock = book.availableCopies > 0 && book.availableCopies <= book.totalCopies * 0.3;

                return (
                  <motion.div key={book.id} variants={itemVariants} layout>
                    <Card className={cn(
                      'overflow-hidden border-0 shadow-sm rounded-xl hover:shadow-lg transition-all group',
                      !isAvailable && 'opacity-75',
                    )}>
                      {/* Book Cover */}
                      <div className={cn('h-40 bg-gradient-to-br flex items-center justify-center relative overflow-hidden', cat.gradient)}>
                        {/* Decorative circles */}
                        <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
                        <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-white/5" />

                        <div className="relative z-10 text-center">
                          <span className="text-5xl opacity-40 block mb-1">{cat.icon}</span>
                          <p className="text-white/50 text-[10px] font-medium uppercase tracking-wider">{cat.label}</p>
                        </div>

                        {/* Availability Badge */}
                        <div className="absolute top-3 right-3">
                          {isAvailable ? (
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              className={cn(
                                'px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-sm shadow-sm',
                                isLowStock
                                  ? 'bg-amber-400/90 text-amber-900'
                                  : 'bg-emerald-400/90 text-emerald-900',
                              )}
                            >
                              <CheckCircle2 className="h-3 w-3 inline mr-1" />
                              {book.availableCopies} left
                            </motion.div>
                          ) : (
                            <motion.div
                              animate={{ scale: [1, 1.05, 1] }}
                              transition={{ repeat: Infinity, duration: 2 }}
                              className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-red-500/90 text-white backdrop-blur-sm shadow-sm"
                            >
                              Unavailable
                            </motion.div>
                          )}
                        </div>

                        {/* Category badge */}
                        <div className="absolute bottom-3 left-3">
                          <Badge className="bg-black/25 text-white border-0 text-[10px] backdrop-blur-sm font-medium">
                            {cat.icon} {cat.label}
                          </Badge>
                        </div>
                      </div>

                      <CardContent className="p-4 space-y-3">
                        {/* Title & Author */}
                        <div className="min-w-0">
                          <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate text-sm leading-tight group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                            {book.title}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{book.author}</p>
                        </div>

                        {/* Metadata */}
                        <div className="flex items-center gap-3 text-[11px] text-gray-400 dark:text-gray-500">
                          {book.shelfLocation && (
                            <span className="flex items-center gap-1">
                              <Layers className="h-3 w-3" />
                              {book.shelfLocation}
                            </span>
                          )}
                          {book.publisher && (
                            <span className="flex items-center gap-1 truncate">
                              <Hash className="h-3 w-3 shrink-0" />
                              <span className="truncate">{book.publisher}</span>
                            </span>
                          )}
                          {book.publishedYear && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {book.publishedYear}
                            </span>
                          )}
                        </div>

                        {/* Availability Bar */}
                        <AvailabilityBar available={book.availableCopies} total={book.totalCopies} />

                        {/* Issue Button */}
                        {user?.role === 'ADMIN' && isAvailable && (
                          <Dialog open={issueDialogOpen && selectedBookId === book.id} onOpenChange={(open) => { setIssueDialogOpen(open); if (open) setSelectedBookId(book.id); }}>
                            <DialogTrigger asChild>
                              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Button size="sm" className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 text-xs h-8 shadow-sm">
                                  <BookMarked className="h-3.5 w-3.5 mr-1.5" />
                                  Issue Book
                                </Button>
                              </motion.div>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                              <DialogHeader>
                                <DialogTitle className="flex items-center gap-2"><BookMarked className="h-5 w-5 text-emerald-500" /> Issue Book</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-3">
                                <div className={cn('rounded-xl p-3 bg-gradient-to-r', cat.gradient, 'bg-opacity-10')}>
                                  <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-lg p-3">
                                    <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{book.title}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{book.author}</p>
                                  </div>
                                </div>
                                <div>
                                  <Label>Student</Label>
                                  <Select value={issueForm.studentId} onValueChange={(v) => setIssueForm(f => ({ ...f, studentId: v }))}>
                                    <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                                    <SelectContent>
                                      {students.map((s: any) => (
                                        <SelectItem key={s.id} value={s.id}>{s.name} ({s.admissionNo})</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label>Due Date</Label>
                                  <Input
                                    type="date"
                                    value={issueForm.dueDate}
                                    onChange={(e) => setIssueForm(f => ({ ...f, dueDate: e.target.value }))}
                                  />
                                </div>
                              </div>
                              <DialogFooter>
                                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                                <Button onClick={issueBook} disabled={!issueForm.studentId || !issueForm.dueDate} className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600">
                                  Issue
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      )}

      {/* ─── My Books Tab ─────────────────────────────────── */}
      {(activeTab === 'mybooks' || activeTab === 'issued') && (
        <div className="space-y-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-36 w-full rounded-xl" />
              ))}
            </div>
          ) : activeMyBooks.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
              <div className="relative mx-auto flex h-28 w-28 items-center justify-center mb-6">
                <div className="absolute inset-0 rounded-full bg-emerald-50 dark:bg-emerald-950/20 animate-pulse" />
                <div className="absolute inset-3 rounded-full bg-emerald-100 dark:bg-emerald-950/40" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 shadow-lg shadow-teal-500/20">
                  <BookMarked className="h-8 w-8 text-white" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No Books Issued</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                {user?.role === 'ADMIN' ? 'No active book issues across all students.' : "You don't have any books checked out right now."}
              </p>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="space-y-3"
            >
              {activeMyBooks.map((issue: any) => {
                const isOverdue = issue.status === 'OVERDUE';
                const days = daysUntilDue(issue.dueDate);
                const cat = categoryConfig[issue.bookCategory] || categoryConfig.FICTION;

                return (
                  <motion.div key={issue.id} variants={itemVariants} layout>
                    <Card className={cn(
                      'overflow-hidden border-0 shadow-sm rounded-xl transition-all hover:shadow-md',
                      isOverdue && 'ring-2 ring-red-200 dark:ring-red-900/50',
                    )}>
                      {/* Overdue gradient strip */}
                      {isOverdue && (
                        <div className="h-1 bg-gradient-to-r from-red-500 to-rose-500" />
                      )}

                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Book icon */}
                          <motion.div
                            whileHover={{ scale: 1.05, rotate: -2 }}
                            className={cn(
                              'flex h-16 w-14 items-center justify-center rounded-xl bg-gradient-to-br shrink-0 shadow-md relative overflow-hidden',
                              cat.gradient,
                            )}
                          >
                            <span className="text-2xl">{cat.icon}</span>
                            <div className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-white/10" />
                          </motion.div>

                          {/* Book Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate text-sm">{issue.bookTitle}</h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{issue.bookAuthor}</p>
                              </div>
                              {isOverdue ? (
                                <motion.div
                                  animate={{ scale: [1, 1.05, 1] }}
                                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                                >
                                  <Badge className="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 border border-red-200 dark:border-red-800 shrink-0 shadow-sm">
                                    <AlertTriangle className="h-3 w-3 mr-1" />
                                    Overdue
                                  </Badge>
                                </motion.div>
                              ) : (
                                <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Issued
                                </Badge>
                              )}
                            </div>

                            {/* Dates */}
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2.5">
                              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                                <Calendar className="h-3 w-3" />
                                <span>Issued: {formatDate(issue.issuedDate)}</span>
                              </div>
                              <div className={cn(
                                'flex items-center gap-1.5 text-xs',
                                isOverdue
                                  ? 'text-red-600 dark:text-red-400 font-semibold'
                                  : days <= 3 && days > 0
                                    ? 'text-amber-600 dark:text-amber-400 font-semibold'
                                    : 'text-gray-500 dark:text-gray-400',
                              )}>
                                <Clock className="h-3 w-3" />
                                <span>Due: {formatDate(issue.dueDate)}</span>
                              </div>

                              {/* Due warning badge */}
                              {!isOverdue && days <= 3 && days > 0 && (
                                <motion.div
                                  initial={{ opacity: 0, x: 10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                >
                                  <Badge variant="outline" className="text-amber-600 border-amber-200 dark:border-amber-800 dark:text-amber-400 text-[10px] h-5 bg-amber-50 dark:bg-amber-950/30">
                                    <AlertTriangle className="h-2.5 w-2.5 mr-1" />
                                    Due in {days} day{days !== 1 ? 's' : ''}
                                  </Badge>
                                </motion.div>
                              )}
                              {isOverdue && days < 0 && (
                                <motion.div
                                  initial={{ opacity: 0, x: 10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                >
                                  <Badge className="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 border-0 text-[10px] h-5">
                                    {Math.abs(days)} day{Math.abs(days) !== 1 ? 's' : ''} overdue
                                  </Badge>
                                </motion.div>
                              )}
                            </div>

                            {/* Extra info for admin view */}
                            {activeTab === 'issued' && issue.studentName && (
                              <div className="mt-2.5 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/50 rounded-lg px-3 py-2 border border-gray-100 dark:border-gray-800">
                                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 text-[10px] font-bold">
                                  {issue.studentName.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                                </div>
                                <span className="font-medium">{issue.studentName}</span>
                                {issue.rollNumber && (
                                  <>
                                    <span className="text-gray-300 dark:text-gray-600">•</span>
                                    <span>{issue.rollNumber}</span>
                                  </>
                                )}
                                {issue.className && (
                                  <>
                                    <span className="text-gray-300 dark:text-gray-600">•</span>
                                    <span>{issue.className}</span>
                                  </>
                                )}
                              </div>
                            )}

                            {/* Fine display */}
                            {issue.fine > 0 && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-2.5"
                              >
                                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/20 rounded-xl px-3.5 py-2.5 border border-red-100 dark:border-red-900/50">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50 shrink-0">
                                    <IndianRupee className="h-4 w-4 text-red-600 dark:text-red-400" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-baseline gap-1.5">
                                      <span className="text-sm font-bold text-red-700 dark:text-red-400">Fine: ₹{issue.fine}</span>
                                    </div>
                                    <p className="text-[11px] text-red-500 dark:text-red-400/70 mt-0.5">
                                      {Math.abs(daysUntilDue(issue.dueDate))} days × ₹5/day penalty
                                    </p>
                                  </div>
                                </div>
                              </motion.div>
                            )}

                            {/* Return button for admin */}
                            {user?.role === 'ADMIN' && (issue.status === 'ISSUED' || issue.status === 'OVERDUE') && (
                              <div className="mt-3">
                                <Dialog open={returnDialogOpen && returnIssueId === issue.id} onOpenChange={(open) => { setReturnDialogOpen(open); if (open) setReturnIssueId(issue.id); }}>
                                  <DialogTrigger asChild>
                                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                      <Button
                                        size="sm"
                                        variant={isOverdue ? 'destructive' : 'outline'}
                                        className={cn(
                                          'text-xs h-8 shadow-sm',
                                          !isOverdue && 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/50',
                                        )}
                                      >
                                        <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                                        {isOverdue ? 'Return & Collect Fine' : 'Return Book'}
                                      </Button>
                                    </motion.div>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-sm">
                                    <DialogHeader>
                                      <DialogTitle className="flex items-center gap-2">
                                        <RotateCcw className={cn('h-5 w-5', isOverdue ? 'text-red-500' : 'text-emerald-500')} />
                                        Confirm Return
                                      </DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-3">
                                      <div className={cn('rounded-xl p-3 bg-gradient-to-r', cat.gradient)}>
                                        <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-lg p-3">
                                          <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{issue.bookTitle}</p>
                                          <p className="text-xs text-gray-500 dark:text-gray-400">{issue.bookAuthor}</p>
                                        </div>
                                      </div>
                                      {isOverdue && (
                                        <div className="bg-red-50 dark:bg-red-950/20 rounded-xl p-3.5 border border-red-100 dark:border-red-900/50">
                                          <div className="flex items-center gap-2 mb-1">
                                            <AlertTriangle className="h-4 w-4 text-red-500" />
                                            <p className="text-sm font-semibold text-red-700 dark:text-red-400">Fine Calculation</p>
                                          </div>
                                          <div className="space-y-1 text-xs text-red-600 dark:text-red-400/80 ml-6">
                                            <p>Overdue: {Math.abs(daysUntilDue(issue.dueDate))} days</p>
                                            <p>Rate: ₹5 per day</p>
                                            <p className="font-bold text-red-700 dark:text-red-300 text-sm mt-1 pt-1 border-t border-red-200 dark:border-red-900">
                                              Total Fine: ₹{issue.fine}
                                            </p>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                    <DialogFooter>
                                      <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                                      <Button
                                        onClick={returnBook}
                                        className={cn(
                                          'text-white shadow-sm',
                                          isOverdue
                                            ? 'bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600'
                                            : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600',
                                        )}
                                      >
                                        Confirm Return
                                      </Button>
                                    </DialogFooter>
                                  </DialogContent>
                                </Dialog>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
