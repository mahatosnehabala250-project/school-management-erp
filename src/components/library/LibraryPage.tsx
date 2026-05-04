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
  Building2,
  Filter,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

const categoryColors: Record<string, { bg: string; gradient: string; badge: string; light: string; icon: string }> = {
  FICTION: { bg: 'bg-violet-100 dark:bg-violet-950/50', gradient: 'from-violet-500 to-purple-500', badge: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300', light: 'bg-violet-50 dark:bg-violet-950/30', icon: '📖' },
  NON_FICTION: { bg: 'bg-teal-100 dark:bg-teal-950/50', gradient: 'from-teal-500 to-emerald-500', badge: 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300', light: 'bg-teal-50 dark:bg-teal-950/30', icon: '📚' },
  REFERENCE: { bg: 'bg-amber-100 dark:bg-amber-950/50', gradient: 'from-amber-500 to-orange-500', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300', light: 'bg-amber-50 dark:bg-amber-950/30', icon: '📋' },
  TEXTBOOK: { bg: 'bg-emerald-100 dark:bg-emerald-950/50', gradient: 'from-emerald-500 to-teal-500', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300', light: 'bg-emerald-50 dark:bg-emerald-950/30', icon: '📗' },
  MAGAZINE: { bg: 'bg-rose-100 dark:bg-rose-950/50', gradient: 'from-rose-500 to-pink-500', badge: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300', light: 'bg-rose-50 dark:bg-rose-950/30', icon: '📰' },
};

const categories = ['ALL', 'FICTION', 'NON_FICTION', 'REFERENCE', 'TEXTBOOK', 'MAGAZINE'];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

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

  const activeMyBooks = myBooks.filter(b => b.status === 'ISSUED' || b.status === 'OVERDUE');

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
            <p className="text-sm text-gray-500 dark:text-gray-400">{books.length} books • {activeMyBooks.length} currently issued</p>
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

      {/* Tabs: Catalog / My Books */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-gray-100 dark:bg-gray-900">
          <TabsTrigger value="catalog" className="data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-gray-800">
            <BookOpen className="h-4 w-4 mr-1.5" />
            Catalog
          </TabsTrigger>
          {(user?.role === 'STUDENT' || user?.role === 'PARENT' || user?.role === 'ADMIN') && (
            <TabsTrigger value="mybooks" className="data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-gray-800">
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
            <TabsTrigger value="issued" className="data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-gray-800">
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

      {/* ─── Catalog Tab ──────────────────────────────────── */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {/* Search + Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search books by title, author, or ISBN..."
                className="pl-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="h-4 w-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                </button>
              )}
            </div>
          </div>

          {/* Category pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map(cat => {
              const color = categoryColors[cat];
              return (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border',
                    categoryFilter === cat
                      ? cat === 'ALL'
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
                        : `${color.bg} ${color.badge} border-current/10`
                      : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-400 dark:hover:border-gray-700'
                  )}
                >
                  {cat !== 'ALL' && <span>{color.icon}</span>}
                  {cat === 'ALL' ? 'All' : cat.replace('_', ' ')}
                </button>
              );
            })}
          </div>

          {/* Loading Skeletons */}
          {loading ? (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-64 w-full rounded-xl" />
            ))}
          </div>
          ) : filteredBooks.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                <BookOpenCheck className="h-10 w-10 text-gray-300 dark:text-gray-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">
                {searchTerm || categoryFilter !== 'ALL' ? 'No books found' : 'Library is empty'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                {searchTerm || categoryFilter !== 'ALL' ? 'Try adjusting your search or filters' : 'Add your first book to get started.'}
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
                const cat = categoryColors[book.category] || categoryColors.FICTION;
                const isAvailable = book.availableCopies > 0;

                return (
                  <motion.div key={book.id} variants={itemVariants} layout>
                    <Card className="overflow-hidden border-0 shadow-sm rounded-xl hover:shadow-md transition-all group">
                      {/* Book Cover Placeholder */}
                      <div className={cn('h-36 bg-gradient-to-br flex items-center justify-center relative', cat.gradient)}>
                        <span className="text-5xl opacity-30">{cat.icon}</span>
                        <div className="absolute top-2 right-2">
                          {isAvailable ? (
                            <Badge className="bg-white/90 text-emerald-700 border-0 shadow-sm text-[10px]">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              {book.availableCopies} of {book.totalCopies}
                            </Badge>
                          ) : (
                            <Badge className="bg-red-500/90 text-white border-0 shadow-sm text-[10px]">
                              Unavailable
                            </Badge>
                          )}
                        </div>
                        <div className="absolute bottom-2 left-2">
                          <Badge className="bg-black/30 text-white border-0 text-[10px] backdrop-blur-sm">
                            {book.category.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>

                      <CardContent className="p-4 space-y-3">
                        <div className="min-w-0">
                          <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate text-sm leading-tight">{book.title}</h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{book.author}</p>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-gray-400">
                          {book.shelfLocation && (
                            <span className="flex items-center gap-1"><Layers className="h-3 w-3" />{book.shelfLocation}</span>
                          )}
                          {book.publishedYear && (
                            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{book.publishedYear}</span>
                          )}
                        </div>

                        {user?.role === 'ADMIN' && isAvailable && (
                          <Dialog open={issueDialogOpen && selectedBookId === book.id} onOpenChange={(open) => { setIssueDialogOpen(open); if (open) setSelectedBookId(book.id); }}>
                            <DialogTrigger asChild>
                              <Button size="sm" className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 text-xs h-8">
                                <BookMarked className="h-3.5 w-3.5 mr-1.5" />
                                Issue Book
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                              <DialogHeader>
                                <DialogTitle className="flex items-center gap-2"><BookMarked className="h-5 w-5 text-emerald-500" /> Issue Book</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-3">
                                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                                  <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{book.title}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">{book.author}</p>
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
          {/* My Books Skeletons */}
          {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
          ) : activeMyBooks.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                <BookMarked className="h-10 w-10 text-gray-300 dark:text-gray-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No Books Issued</h3>
              <p className="text-gray-500 dark:text-gray-400">
                {user?.role === 'ADMIN' ? 'No active book issues across all students.' : "You don't have any books checked out."}
              </p>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="space-y-3"
            >
              {activeMyBooks.map((issue) => {
                const isOverdue = issue.status === 'OVERDUE';
                const days = daysUntilDue(issue.dueDate);
                const cat = categoryColors[issue.bookCategory] || categoryColors.FICTION;

                return (
                  <motion.div key={issue.id} variants={itemVariants}>
                    <Card className={cn(
                      'overflow-hidden border-0 shadow-sm rounded-xl transition-all',
                      isOverdue && 'border-l-4 border-l-red-500 dark:border-l-red-600'
                    )}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Book icon */}
                          <div className={cn('flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br shrink-0 text-2xl', cat.gradient)}>
                            {cat.icon}
                          </div>

                          {/* Book Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate">{issue.bookTitle}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{issue.bookAuthor}</p>
                              </div>
                              {isOverdue ? (
                                <Badge className="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 border-0 shrink-0">
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  Overdue
                                </Badge>
                              ) : (
                                <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-0 shrink-0">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Issued
                                </Badge>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-500 dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Issued: {formatDate(issue.issuedDate)}
                              </span>
                              <span className={cn('flex items-center gap-1', isOverdue && 'text-red-600 dark:text-red-400 font-semibold')}>
                                <Calendar className="h-3 w-3" />
                                Due: {formatDate(issue.dueDate)}
                              </span>
                              {!isOverdue && days <= 3 && days > 0 && (
                                <Badge variant="outline" className="text-amber-600 border-amber-200 dark:border-amber-800 dark:text-amber-400 text-[10px]">
                                  Due in {days} day{days !== 1 ? 's' : ''}
                                </Badge>
                              )}
                            </div>

                            {/* Extra info for admin view */}
                            {activeTab === 'issued' && issue.studentName && (
                              <div className="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                <User className="h-3 w-3" />
                                <span>{issue.studentName}</span>
                                {issue.rollNumber && <span className="text-gray-300 dark:text-gray-600">•</span>}
                                {issue.rollNumber && <span>{issue.rollNumber}</span>}
                                {issue.className && <span className="text-gray-300 dark:text-gray-600">•</span>}
                                {issue.className && <span>{issue.className}</span>}
                              </div>
                            )}

                            {/* Fine display */}
                            {issue.fine > 0 && (
                              <div className="mt-2 flex items-center gap-2 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
                                <IndianRupee className="h-4 w-4 text-red-500" />
                                <span className="text-sm font-semibold text-red-700 dark:text-red-400">Fine: ₹{issue.fine}</span>
                                <span className="text-xs text-red-500">({Math.floor(issue.fine / 5)} days overdue)</span>
                              </div>
                            )}

                            {/* Return button for admin */}
                            {user?.role === 'ADMIN' && (issue.status === 'ISSUED' || issue.status === 'OVERDUE') && (
                              <div className="mt-3">
                                <Dialog open={returnDialogOpen && returnIssueId === issue.id} onOpenChange={(open) => { setReturnDialogOpen(open); if (open) setReturnIssueId(issue.id); }}>
                                  <DialogTrigger asChild>
                                    <Button size="sm" variant={isOverdue ? 'destructive' : 'outline'} className={cn('text-xs h-8', !isOverdue && 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/50')}>
                                      <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                                      {isOverdue ? 'Return & Collect Fine' : 'Return Book'}
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-sm">
                                    <DialogHeader>
                                      <DialogTitle>Confirm Return</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-3">
                                      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                                        <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{issue.bookTitle}</p>
                                        <p className="text-xs text-gray-500">{issue.bookAuthor}</p>
                                      </div>
                                      {isOverdue && (
                                        <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-3">
                                          <p className="text-sm text-red-700 dark:text-red-400 font-semibold">
                                            Fine: ₹{issue.fine} ({Math.floor(issue.fine / 5)} days × ₹5/day)
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                    <DialogFooter>
                                      <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                                      <Button onClick={returnBook} className={isOverdue ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600'}>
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
