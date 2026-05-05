'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useStore } from '@/store';
import { apiFetch, apiPost } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarHeart,
  Calendar,
  MapPin,
  User,
  Plus,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CalendarDays,
  Clock,
  Search,
  Star,
  X,
  Filter,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// ─── Types ───────────────────────────────────────────────────────

interface SchoolEvent {
  id: string;
  title: string;
  description: string | null;
  eventDate: string;
  eventType: string;
  venue: string | null;
  organizer: string | null;
  status: string;
  images: string;
  highlights: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Constants ───────────────────────────────────────────────────

const eventTypeConfig: Record<string, {
  emoji: string;
  label: string;
  gradient: string;
  gradientLight: string;
  pillBg: string;
  pillText: string;
  dotBg: string;
  headerBg: string;
  headerDarkBg: string;
  iconRing: string;
}> = {
  CELEBRATION: {
    emoji: '🎉',
    label: 'Celebration',
    gradient: 'from-emerald-500 to-emerald-600',
    gradientLight: 'from-emerald-50 to-green-50',
    pillBg: 'bg-emerald-100 dark:bg-emerald-950/50',
    pillText: 'text-emerald-700 dark:text-emerald-300',
    dotBg: 'bg-emerald-500',
    headerBg: 'bg-emerald-50/80',
    headerDarkBg: 'dark:bg-emerald-950/30',
    iconRing: 'ring-emerald-100 dark:ring-emerald-950/50',
  },
  SPORTS: {
    emoji: '⚽',
    label: 'Sports',
    gradient: 'from-amber-500 to-amber-600',
    gradientLight: 'from-amber-50 to-yellow-50',
    pillBg: 'bg-amber-100 dark:bg-amber-950/50',
    pillText: 'text-amber-700 dark:text-amber-300',
    dotBg: 'bg-amber-500',
    headerBg: 'bg-amber-50/80',
    headerDarkBg: 'dark:bg-amber-950/30',
    iconRing: 'ring-amber-100 dark:ring-amber-950/50',
  },
  ACADEMIC: {
    emoji: '📚',
    label: 'Academic',
    gradient: 'from-teal-500 to-teal-600',
    gradientLight: 'from-teal-50 to-cyan-50',
    pillBg: 'bg-teal-100 dark:bg-teal-950/50',
    pillText: 'text-teal-700 dark:text-teal-300',
    dotBg: 'bg-teal-500',
    headerBg: 'bg-teal-50/80',
    headerDarkBg: 'dark:bg-teal-950/30',
    iconRing: 'ring-teal-100 dark:ring-teal-950/50',
  },
  CULTURAL: {
    emoji: '🎭',
    label: 'Cultural',
    gradient: 'from-violet-500 to-violet-600',
    gradientLight: 'from-violet-50 to-purple-50',
    pillBg: 'bg-violet-100 dark:bg-violet-950/50',
    pillText: 'text-violet-700 dark:text-violet-300',
    dotBg: 'bg-violet-500',
    headerBg: 'bg-violet-50/80',
    headerDarkBg: 'dark:bg-violet-950/30',
    iconRing: 'ring-violet-100 dark:ring-violet-950/50',
  },
  FIELD_TRIP: {
    emoji: '🚌',
    label: 'Field Trip',
    gradient: 'from-rose-500 to-rose-600',
    gradientLight: 'from-rose-50 to-pink-50',
    pillBg: 'bg-rose-100 dark:bg-rose-950/50',
    pillText: 'text-rose-700 dark:text-rose-300',
    dotBg: 'bg-rose-500',
    headerBg: 'bg-rose-50/80',
    headerDarkBg: 'dark:bg-rose-950/30',
    iconRing: 'ring-rose-100 dark:ring-rose-950/50',
  },
  OTHER: {
    emoji: '📌',
    label: 'Other',
    gradient: 'from-gray-500 to-gray-600',
    gradientLight: 'from-gray-50 to-slate-50',
    pillBg: 'bg-gray-100 dark:bg-gray-800/50',
    pillText: 'text-gray-700 dark:text-gray-300',
    dotBg: 'bg-gray-500',
    headerBg: 'bg-gray-50/80',
    headerDarkBg: 'dark:bg-gray-800/30',
    iconRing: 'ring-gray-100 dark:ring-gray-800/50',
  },
};

const statusConfig: Record<string, { label: string; bg: string; text: string; dotBg: string }> = {
  UPCOMING: { label: 'Upcoming', bg: 'bg-emerald-100 dark:bg-emerald-950/50', text: 'text-emerald-700 dark:text-emerald-300', dotBg: 'bg-emerald-500' },
  ONGOING: { label: 'Ongoing', bg: 'bg-amber-100 dark:bg-amber-950/50', text: 'text-amber-700 dark:text-amber-300', dotBg: 'bg-amber-500' },
  COMPLETED: { label: 'Completed', bg: 'bg-gray-100 dark:bg-gray-800/50', text: 'text-gray-600 dark:text-gray-400', dotBg: 'bg-gray-400' },
  CANCELLED: { label: 'Cancelled', bg: 'bg-red-100 dark:bg-red-950/50', text: 'text-red-700 dark:text-red-300', dotBg: 'bg-red-500' },
};

const typeFilterOptions = [
  { value: 'ALL', label: 'All Events', emoji: '📋' },
  { value: 'CELEBRATION', label: 'Celebration', emoji: '🎉' },
  { value: 'SPORTS', label: 'Sports', emoji: '⚽' },
  { value: 'ACADEMIC', label: 'Academic', emoji: '📚' },
  { value: 'CULTURAL', label: 'Cultural', emoji: '🎭' },
  { value: 'FIELD_TRIP', label: 'Field Trip', emoji: '🚌' },
];

const statusFilterOptions = [
  { value: 'ALL', label: 'All Status', emoji: '📊' },
  { value: 'UPCOMING', label: 'Upcoming', emoji: '📅' },
  { value: 'ONGOING', label: 'Ongoing', emoji: '⚡' },
  { value: 'COMPLETED', label: 'Completed', emoji: '✅' },
  { value: 'CANCELLED', label: 'Cancelled', emoji: '❌' },
];

const staggerContainer = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.08 },
  },
};

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const scaleIn = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
};

// ─── Helpers ─────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getRelativeDate(dateStr: string): string {
  const eventDate = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  eventDate.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 0 && diffDays <= 7) return `In ${diffDays} days`;
  if (diffDays < 0 && diffDays >= -7) return `${Math.abs(diffDays)} days ago`;
  return '';
}

// ─── Component ───────────────────────────────────────────────────

export default function EventsPage() {
  const { user } = useStore();
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(true);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formEventType, setFormEventType] = useState('CULTURAL');
  const [formEventDate, setFormEventDate] = useState('');
  const [formVenue, setFormVenue] = useState('');
  const [formOrganizer, setFormOrganizer] = useState('');
  const [formStatus, setFormStatus] = useState('UPCOMING');
  const [formHighlights, setFormHighlights] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (typeFilter !== 'ALL') params.set('type', typeFilter);
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      const query = params.toString();
      const data = await apiFetch<SchoolEvent[]>(`/api/events${query ? `?${query}` : ''}`);
      setEvents(data);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Client-side search filter
  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return events;
    const q = searchQuery.toLowerCase();
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.eventType.toLowerCase().includes(q) ||
        e.venue?.toLowerCase().includes(q) ||
        e.organizer?.toLowerCase().includes(q) ||
        e.description?.toLowerCase().includes(q)
    );
  }, [events, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCreateEvent = async () => {
    if (!formTitle || !formEventDate) return;
    try {
      setSubmitting(true);
      const highlightsArray = formHighlights
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean);
      await apiPost('/api/events', {
        title: formTitle,
        description: formDescription || undefined,
        eventType: formEventType,
        eventDate: formEventDate,
        venue: formVenue || undefined,
        organizer: formOrganizer || undefined,
        status: formStatus,
        highlights: highlightsArray.length > 0 ? highlightsArray : undefined,
      });
      setCreateDialogOpen(false);
      resetForm();
      fetchEvents();
    } catch (error) {
      console.error('Failed to create event:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormTitle('');
    setFormDescription('');
    setFormEventType('CULTURAL');
    setFormEventDate('');
    setFormVenue('');
    setFormOrganizer('');
    setFormStatus('UPCOMING');
    setFormHighlights('');
  };

  const hasActiveFilters = typeFilter !== 'ALL' || statusFilter !== 'ALL' || searchQuery.trim() !== '';

  const clearFilters = () => {
    setTypeFilter('ALL');
    setStatusFilter('ALL');
    setSearchQuery('');
  };

  // ─── Stats ────────────────────────────────────────────────
  const totalEvents = events.length;
  const upcomingCount = events.filter((e) => e.status === 'UPCOMING').length;
  const completedCount = events.filter((e) => e.status === 'COMPLETED').length;
  const now = new Date();
  const thisMonthCount = events.filter((e) => {
    const d = new Date(e.eventDate);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const stats = [
    { icon: CalendarHeart, label: 'Total Events', count: totalEvents, iconColor: 'text-rose-500', ringBg: 'ring-rose-50 dark:ring-rose-950/50', gradient: 'from-rose-500/10 to-pink-500/10 dark:from-rose-950/20 dark:to-pink-950/20' },
    { icon: Clock, label: 'Upcoming', count: upcomingCount, iconColor: 'text-emerald-500', ringBg: 'ring-emerald-50 dark:ring-emerald-950/50', gradient: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/20 dark:to-teal-950/20' },
    { icon: CheckCircle, label: 'Completed', count: completedCount, iconColor: 'text-gray-500', ringBg: 'ring-gray-50 dark:ring-gray-800/50', gradient: 'from-gray-500/10 to-slate-500/10 dark:from-gray-900/20 dark:to-slate-900/20' },
    { icon: CalendarDays, label: 'This Month', count: thisMonthCount, iconColor: 'text-violet-500', ringBg: 'ring-violet-50 dark:ring-violet-950/50', gradient: 'from-violet-500/10 to-purple-500/10 dark:from-violet-950/20 dark:to-purple-950/20' },
  ];

  return (
    <div className="space-y-6">
      {/* ─── Page Header ────────────────────────────────────── */}
      <motion.div initial="initial" animate="animate" variants={fadeInUp} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-violet-600 shadow-lg shadow-rose-500/25"
          >
            <CalendarHeart className="h-6 w-6 text-white" />
          </motion.div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">School Events</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Stay updated with upcoming activities</p>
          </div>
        </div>
        {user?.role === 'ADMIN' && (
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button
                  className="bg-gradient-to-r from-rose-500 to-violet-600 hover:from-rose-600 hover:to-violet-700 text-white shadow-md shadow-rose-500/25"
                  onClick={resetForm}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Event
                </Button>
              </motion.div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-violet-600">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                  Create New Event
                </DialogTitle>
                <DialogDescription className="text-gray-500 dark:text-gray-400">Add a new school event to the calendar</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div className="grid gap-2">
                  <Label htmlFor="event-title" className="text-gray-700 dark:text-gray-300">Title *</Label>
                  <Input
                    id="event-title"
                    placeholder="Enter event title"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus-visible:ring-emerald-500/30"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="event-description" className="text-gray-700 dark:text-gray-300">Description</Label>
                  <Textarea
                    id="event-description"
                    placeholder="Describe the event..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    rows={3}
                    className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus-visible:ring-emerald-500/30"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label className="text-gray-700 dark:text-gray-300">Event Type *</Label>
                    <Select value={formEventType} onValueChange={setFormEventType}>
                      <SelectTrigger className="w-full bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CULTURAL">🎭 Cultural</SelectItem>
                        <SelectItem value="SPORTS">⚽ Sports</SelectItem>
                        <SelectItem value="ACADEMIC">📚 Academic</SelectItem>
                        <SelectItem value="CELEBRATION">🎉 Celebration</SelectItem>
                        <SelectItem value="FIELD_TRIP">🚌 Field Trip</SelectItem>
                        <SelectItem value="OTHER">📌 Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label className="text-gray-700 dark:text-gray-300">Event Date *</Label>
                    <Input
                      type="date"
                      value={formEventDate}
                      onChange={(e) => setFormEventDate(e.target.value)}
                      className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus-visible:ring-emerald-500/30"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="event-venue" className="text-gray-700 dark:text-gray-300">Venue</Label>
                    <Input
                      id="event-venue"
                      placeholder="Event location"
                      value={formVenue}
                      onChange={(e) => setFormVenue(e.target.value)}
                      className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus-visible:ring-emerald-500/30"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="event-organizer" className="text-gray-700 dark:text-gray-300">Organizer</Label>
                    <Input
                      id="event-organizer"
                      placeholder="Who's organizing"
                      value={formOrganizer}
                      onChange={(e) => setFormOrganizer(e.target.value)}
                      className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus-visible:ring-emerald-500/30"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label className="text-gray-700 dark:text-gray-300">Status</Label>
                  <Select value={formStatus} onValueChange={setFormStatus}>
                    <SelectTrigger className="w-full bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UPCOMING">Upcoming</SelectItem>
                      <SelectItem value="ONGOING">Ongoing</SelectItem>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="event-highlights" className="text-gray-700 dark:text-gray-300">Highlights</Label>
                  <Textarea
                    id="event-highlights"
                    placeholder="Enter highlights separated by commas..."
                    value={formHighlights}
                    onChange={(e) => setFormHighlights(e.target.value)}
                    rows={2}
                    className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus-visible:ring-emerald-500/30"
                  />
                  <p className="text-xs text-gray-400 dark:text-gray-500">Separate multiple highlights with commas</p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)} className="border-gray-200 dark:border-gray-700">
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateEvent}
                  disabled={!formTitle || !formEventDate || submitting}
                  className="bg-gradient-to-r from-rose-500 to-violet-600 hover:from-rose-600 hover:to-violet-700 text-white shadow-md shadow-rose-500/25"
                >
                  {submitting ? 'Creating...' : 'Create Event'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </motion.div>

      {/* ─── Stats Bar ──────────────────────────────────────── */}
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              variants={scaleIn}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
              className={cn(
                'relative overflow-hidden rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700/50',
                'bg-white dark:bg-gray-800/50'
              )}
            >
              <div className={cn('absolute inset-0 bg-gradient-to-br opacity-50', stat.gradient)} />
              <div className="relative flex items-center gap-3">
                <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl ring-4', stat.ringBg)}>
                  <Icon className={cn('h-5 w-5', stat.iconColor)} />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100 tabular-nums">{stat.count}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ─── Search & Filter Bar ────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="space-y-3"
      >
        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="Search events by title, venue, organizer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter toggle */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
              showFilters
                ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            <Filter className="h-3.5 w-3.5" />
            Filters
            {hasActiveFilters && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold">
                {(typeFilter !== 'ALL' ? 1 : 0) + (statusFilter !== 'ALL' ? 1 : 0)}
              </span>
            )}
            <motion.div
              animate={{ rotate: showFilters ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="h-3 w-3" />
            </motion.div>
          </button>

          {hasActiveFilters && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs font-medium text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 transition-colors"
            >
              <X className="h-3 w-3" />
              Clear all
            </motion.button>
          )}
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="space-y-3 pt-1">
                {/* Type filter pills */}
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2 px-1">Event Type</p>
                  <div className="flex flex-wrap gap-2">
                    {typeFilterOptions.map((opt) => {
                      const config = eventTypeConfig[opt.value];
                      const isActive = typeFilter === opt.value;
                      return (
                        <motion.button
                          key={opt.value}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setTypeFilter(opt.value)}
                          className={cn(
                            'px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200',
                            isActive && opt.value !== 'ALL'
                              ? cn(config.pillBg, config.pillText, 'ring-1 ring-current/20 shadow-sm')
                              : isActive
                              ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 shadow-sm'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                          )}
                        >
                          {opt.emoji} {opt.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Status filter pills */}
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2 px-1">Status</p>
                  <div className="flex flex-wrap gap-2">
                    {statusFilterOptions.map((opt) => {
                      const isActive = statusFilter === opt.value;
                      return (
                        <motion.button
                          key={opt.value}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setStatusFilter(opt.value)}
                          className={cn(
                            'px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200',
                            isActive && opt.value !== 'ALL'
                              ? cn(statusConfig[opt.value].bg, statusConfig[opt.value].text, 'ring-1 ring-current/20 shadow-sm')
                              : isActive
                              ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 shadow-sm'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                          )}
                        >
                          {opt.emoji} {opt.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ─── Event Cards Grid ───────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white dark:bg-gray-800/50 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden animate-pulse">
              <div className="h-24 bg-gradient-to-r from-gray-200 dark:from-gray-700 to-gray-300 dark:to-gray-600" />
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full" />
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full" />
                </div>
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          {/* Empty state illustration */}
          <div className="relative mb-6">
            <div className="h-28 w-28 rounded-full bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-rose-100 to-violet-100 dark:from-rose-950/30 dark:to-violet-950/30 flex items-center justify-center">
                {hasActiveFilters ? (
                  <Search className="h-8 w-8 text-gray-300 dark:text-gray-600" />
                ) : (
                  <CalendarHeart className="h-8 w-8 text-gray-300 dark:text-gray-600" />
                )}
              </div>
            </div>
            {/* Decorative floating elements */}
            <motion.div
              animate={{ y: [-4, 4, -4], rotate: [0, 10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-2 -right-2 text-2xl"
            >
              🎉
            </motion.div>
            <motion.div
              animate={{ y: [4, -4, 4], rotate: [0, -10, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="absolute -bottom-1 -left-3 text-2xl"
            >
              📅
            </motion.div>
            <motion.div
              animate={{ y: [-3, 5, -3] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute top-0 -left-5 text-lg"
            >
              ⭐
            </motion.div>
          </div>

          {hasActiveFilters ? (
            <>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No matching events</h3>
              <p className="text-sm text-gray-400 dark:text-gray-500 mb-4 max-w-xs">
                Try adjusting your search or filters to find what you&apos;re looking for
              </p>
              <motion.div whileTap={{ scale: 0.97 }}>
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </motion.div>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No events yet</h3>
              <p className="text-sm text-gray-400 dark:text-gray-500 max-w-xs">
                School events will appear here once they&apos;re created. Stay tuned for exciting activities!
              </p>
            </>
          )}
        </motion.div>
      ) : (
        <>
          {/* Results count */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-gray-500 dark:text-gray-400"
          >
            Showing {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
            {searchQuery && (
              <span>
                {' '}for &quot;<span className="font-medium text-gray-700 dark:text-gray-300">{searchQuery}</span>&quot;
              </span>
            )}
          </motion.p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredEvents.map((event, index) => {
                const typeConfig = eventTypeConfig[event.eventType] || eventTypeConfig.OTHER;
                const statConfig = statusConfig[event.status] || statusConfig.UPCOMING;
                const isExpanded = expandedCards.has(event.id);
                const parsedHighlights: string[] = event.highlights
                  ? (() => { try { return JSON.parse(event.highlights); } catch { return []; } })()
                  : [];
                const relativeDate = getRelativeDate(event.eventDate);

                return (
                  <motion.div
                    key={event.id}
                    layout
                    variants={scaleIn}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    whileHover={{ y: -3, transition: { duration: 0.2 } }}
                    className="group bg-white dark:bg-gray-800/50 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden transition-shadow duration-200 hover:shadow-md"
                  >
                    {/* Gradient header */}
                    <div className={cn('relative h-28 bg-gradient-to-br overflow-hidden', typeConfig.gradient)}>
                      {/* Decorative circles */}
                      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
                      <div className="absolute -right-2 -bottom-8 h-20 w-20 rounded-full bg-white/5" />
                      <div className="absolute left-4 bottom-4 h-16 w-16 rounded-full bg-white/10" />

                      {/* Content overlay */}
                      <div className="absolute inset-0 flex flex-col justify-between p-4">
                        <div className="flex items-start justify-between">
                          {/* Event type badge */}
                          <span className={cn(
                            'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold',
                            'bg-white/20 backdrop-blur-sm text-white'
                          )}>
                            <span>{typeConfig.emoji}</span>
                            {typeConfig.label}
                          </span>
                          {/* Status badge */}
                          <span className={cn(
                            'inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider',
                            event.status === 'UPCOMING' && 'bg-white/20 backdrop-blur-sm text-white',
                            event.status === 'ONGOING' && 'bg-amber-400/30 backdrop-blur-sm text-white',
                            event.status === 'COMPLETED' && 'bg-gray-400/30 backdrop-blur-sm text-white/80',
                            event.status === 'CANCELLED' && 'bg-red-400/30 backdrop-blur-sm text-white'
                          )}>
                            <span className={cn('h-1.5 w-1.5 rounded-full', statConfig.dotBg.replace('bg-', 'bg-white/80'))} />
                            {statConfig.label}
                          </span>
                        </div>

                        {/* Date display */}
                        <div className="flex items-end justify-between">
                          <div>
                            <p className="text-white/80 text-xs font-medium">
                              {formatDate(event.eventDate)}
                            </p>
                            {relativeDate && (
                              <p className="text-white/60 text-[10px] font-medium mt-0.5">
                                {relativeDate}
                              </p>
                            )}
                          </div>
                          {/* Large emoji */}
                          <span className="text-4xl opacity-30 group-hover:opacity-50 group-hover:scale-110 transition-all duration-300">
                            {typeConfig.emoji}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4">
                      {/* Title */}
                      <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2 leading-tight group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors">
                        {event.title}
                      </h3>

                      {/* Venue & Organizer */}
                      <div className="flex flex-col gap-1.5 mb-3">
                        {event.venue && (
                          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-gray-400 dark:text-gray-500" />
                            <span className="truncate">{event.venue}</span>
                          </div>
                        )}
                        {event.organizer && (
                          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <User className="h-3.5 w-3.5 flex-shrink-0 text-gray-400 dark:text-gray-500" />
                            <span className="truncate">{event.organizer}</span>
                          </div>
                        )}
                      </div>

                      {/* Description (clamped) */}
                      {event.description && (
                        <p className={cn(
                          'text-sm text-gray-600 dark:text-gray-400 leading-relaxed',
                          !isExpanded ? 'line-clamp-2' : ''
                        )}>
                          {event.description}
                        </p>
                      )}

                      {/* Highlights (expandable) */}
                      <AnimatePresence>
                        {isExpanded && parsedHighlights.length > 0 && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700/50">
                              <div className="flex items-center gap-1.5 mb-2">
                                <Star className="h-3.5 w-3.5 text-amber-500" />
                                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Highlights</span>
                              </div>
                              <div className="space-y-1.5">
                                {parsedHighlights.map((h, hi) => (
                                  <motion.div
                                    key={hi}
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: hi * 0.05 }}
                                    className="flex items-start gap-2"
                                  >
                                    <CheckCircle className="h-3.5 w-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-gray-600 dark:text-gray-400">{h}</span>
                                  </motion.div>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Expand/Collapse toggle */}
                      {(event.description || parsedHighlights.length > 0) && (
                        <button
                          onClick={() => toggleExpand(event.id)}
                          className="mt-3 flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                        >
                          <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                            <ChevronDown className="h-3.5 w-3.5" />
                          </motion.div>
                          {isExpanded ? 'Show Less' : 'View Details'}
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
