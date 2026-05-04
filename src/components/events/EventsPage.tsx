'use client';

import { useState, useEffect, useCallback } from 'react';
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
  Trophy,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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

const eventTypeConfig: Record<string, { emoji: string; gradient: string; pillBg: string; pillText: string; dotBg: string }> = {
  CULTURAL: { emoji: '🎭', gradient: 'from-violet-500 to-purple-600', pillBg: 'bg-violet-100 dark:bg-violet-950/50', pillText: 'text-violet-700 dark:text-violet-300', dotBg: 'bg-violet-500' },
  SPORTS: { emoji: '🏆', gradient: 'from-emerald-500 to-teal-600', pillBg: 'bg-emerald-100 dark:bg-emerald-950/50', pillText: 'text-emerald-700 dark:text-emerald-300', dotBg: 'bg-emerald-500' },
  ACADEMIC: { emoji: '🔬', gradient: 'from-teal-500 to-cyan-600', pillBg: 'bg-teal-100 dark:bg-teal-950/50', pillText: 'text-teal-700 dark:text-teal-300', dotBg: 'bg-teal-500' },
  CELEBRATION: { emoji: '🎉', gradient: 'from-rose-500 to-pink-600', pillBg: 'bg-rose-100 dark:bg-rose-950/50', pillText: 'text-rose-700 dark:text-rose-300', dotBg: 'bg-rose-500' },
  FIELD_TRIP: { emoji: '🚌', gradient: 'from-amber-500 to-orange-600', pillBg: 'bg-amber-100 dark:bg-amber-950/50', pillText: 'text-amber-700 dark:text-amber-300', dotBg: 'bg-amber-500' },
  OTHER: { emoji: '📌', gradient: 'from-gray-500 to-gray-600', pillBg: 'bg-gray-100 dark:bg-gray-800/50', pillText: 'text-gray-700 dark:text-gray-300', dotBg: 'bg-gray-500' },
};

const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  UPCOMING: { label: 'Upcoming', bg: 'bg-amber-100 dark:bg-amber-950/50', text: 'text-amber-700 dark:text-amber-300' },
  ONGOING: { label: 'Ongoing', bg: 'bg-emerald-100 dark:bg-emerald-950/50', text: 'text-emerald-700 dark:text-emerald-300' },
  COMPLETED: { label: 'Completed', bg: 'bg-gray-100 dark:bg-gray-800/50', text: 'text-gray-600 dark:text-gray-400' },
  CANCELLED: { label: 'Cancelled', bg: 'bg-red-100 dark:bg-red-950/50', text: 'text-red-700 dark:text-red-300' },
};

const typeFilterOptions = [
  { value: 'ALL', label: 'All' },
  { value: 'CULTURAL', label: '🎭 Cultural' },
  { value: 'SPORTS', label: '🏆 Sports' },
  { value: 'ACADEMIC', label: '🔬 Academic' },
  { value: 'CELEBRATION', label: '🎉 Celebration' },
  { value: 'FIELD_TRIP', label: '🚌 Field Trip' },
];

const statusFilterOptions = [
  { value: 'ALL', label: 'All' },
  { value: 'UPCOMING', label: 'Upcoming' },
  { value: 'ONGOING', label: 'Ongoing' },
  { value: 'COMPLETED', label: 'Completed' },
];

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: 'easeOut' },
};

// ─── Component ───────────────────────────────────────────────────

export default function EventsPage() {
  const { user } = useStore();
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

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

  // ─── Stats ────────────────────────────────────────────────
  const allEvents = events;
  const totalEvents = events.length;
  const upcomingCount = events.filter((e) => e.status === 'UPCOMING').length;
  const completedCount = events.filter((e) => e.status === 'COMPLETED').length;
  const now = new Date();
  const thisMonthCount = events.filter((e) => {
    const d = new Date(e.eventDate);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const stats = [
    { icon: CalendarHeart, label: 'Total Events', count: totalEvents, ringBg: 'ring-rose-50 dark:ring-rose-950/50', iconColor: 'text-rose-500' },
    { icon: Clock, label: 'Upcoming', count: upcomingCount, ringBg: 'ring-amber-50 dark:ring-amber-950/50', iconColor: 'text-amber-500' },
    { icon: CheckCircle, label: 'Completed', count: completedCount, ringBg: 'ring-emerald-50 dark:ring-emerald-950/50', iconColor: 'text-emerald-500' },
    { icon: CalendarDays, label: 'This Month', count: thisMonthCount, ringBg: 'ring-violet-50 dark:ring-violet-950/50', iconColor: 'text-violet-500' },
  ];

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* ─── Page Header ────────────────────────────────────── */}
      <motion.div {...fadeInUp} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl ring-4 ring-rose-50 dark:ring-rose-950/50">
            <CalendarHeart className="h-6 w-6 text-rose-500" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">School Events</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Stay updated with upcoming activities</p>
          </div>
        </div>
        {user?.role === 'ADMIN' && (
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white shadow-md shadow-rose-500/25"
                onClick={resetForm}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Event
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg bg-white dark:bg-gray-900">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-pink-600">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                  Create New Event
                </DialogTitle>
                <DialogDescription>Add a new school event to the calendar</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div className="grid gap-2">
                  <Label htmlFor="event-title">Title *</Label>
                  <Input
                    id="event-title"
                    placeholder="Enter event title"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="event-description">Description</Label>
                  <Textarea
                    id="event-description"
                    placeholder="Describe the event..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Event Type *</Label>
                    <Select value={formEventType} onValueChange={setFormEventType}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CULTURAL">🎭 Cultural</SelectItem>
                        <SelectItem value="SPORTS">🏆 Sports</SelectItem>
                        <SelectItem value="ACADEMIC">🔬 Academic</SelectItem>
                        <SelectItem value="CELEBRATION">🎉 Celebration</SelectItem>
                        <SelectItem value="FIELD_TRIP">🚌 Field Trip</SelectItem>
                        <SelectItem value="OTHER">📌 Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Event Date *</Label>
                    <Input
                      type="date"
                      value={formEventDate}
                      onChange={(e) => setFormEventDate(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="event-venue">Venue</Label>
                    <Input
                      id="event-venue"
                      placeholder="Event location"
                      value={formVenue}
                      onChange={(e) => setFormVenue(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="event-organizer">Organizer</Label>
                    <Input
                      id="event-organizer"
                      placeholder="Who's organizing"
                      value={formOrganizer}
                      onChange={(e) => setFormOrganizer(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Status</Label>
                  <Select value={formStatus} onValueChange={setFormStatus}>
                    <SelectTrigger className="w-full">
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
                  <Label htmlFor="event-highlights">Highlights</Label>
                  <Textarea
                    id="event-highlights"
                    placeholder="Enter highlights separated by commas..."
                    value={formHighlights}
                    onChange={(e) => setFormHighlights(e.target.value)}
                    rows={2}
                  />
                  <p className="text-xs text-gray-400">Separate multiple highlights with commas</p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateEvent}
                  disabled={!formTitle || !formEventDate || submitting}
                  className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white shadow-md shadow-rose-500/25"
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
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 + i * 0.06 }}
              className="bg-white dark:bg-gray-800/50 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700/50 flex items-center gap-3"
            >
              <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl ring-4', stat.ringBg)}>
                <Icon className={cn('h-5 w-5', stat.iconColor)} />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{stat.count}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ─── Filter Pills ───────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="space-y-3"
      >
        {/* Type filter */}
        <div className="flex flex-wrap gap-2">
          {typeFilterOptions.map((opt) => {
            const config = eventTypeConfig[opt.value];
            const isActive = typeFilter === opt.value;
            return (
              <button
                key={opt.value}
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
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Status filter */}
        <div className="flex flex-wrap gap-2">
          {statusFilterOptions.map((opt) => {
            const isActive = statusFilter === opt.value;
            return (
              <button
                key={opt.value}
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
                {opt.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* ─── Event Cards Grid ───────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white dark:bg-gray-800/50 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden animate-pulse">
              <div className="h-2 bg-gradient-to-r from-gray-200 dark:from-gray-700 to-gray-300 dark:to-gray-600" />
              <div className="p-4 space-y-3">
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : allEvents.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
            <CalendarHeart className="h-10 w-10 text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No events found</h3>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            {typeFilter !== 'ALL' || statusFilter !== 'ALL'
              ? 'Try adjusting your filters to see more events'
              : 'There are no school events at the moment'}
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {allEvents.map((event, index) => {
              const typeConfig = eventTypeConfig[event.eventType] || eventTypeConfig.OTHER;
              const statConfig = statusConfig[event.status] || statusConfig.UPCOMING;
              const isExpanded = expandedCards.has(event.id);
              const parsedHighlights: string[] = event.highlights
                ? (() => { try { return JSON.parse(event.highlights); } catch { return []; } })()
                : [];

              return (
                <motion.div
                  key={event.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35, delay: index * 0.06 }}
                  whileHover={{ y: -2, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  className="bg-white dark:bg-gray-800/50 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden transition-shadow duration-200"
                >
                  {/* Gradient header strip */}
                  <div className={cn('h-2 bg-gradient-to-r', typeConfig.gradient)} />

                  <div className="p-4">
                    {/* Type + Status row */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{typeConfig.emoji}</span>
                        <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', typeConfig.pillBg, typeConfig.pillText)}>
                          {event.eventType.replace('_', ' ')}
                        </span>
                      </div>
                      <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', statConfig.bg, statConfig.text)}>
                        {statConfig.label}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2 leading-tight">
                      {event.title}
                    </h3>

                    {/* Date & Venue */}
                    <div className="flex flex-col gap-1.5 mb-3">
                      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                        <span>{formatDate(event.eventDate)}</span>
                      </div>
                      {event.venue && (
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <MapPin className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                          <span>{event.venue}</span>
                        </div>
                      )}
                      {event.organizer && (
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <User className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                          <span>{event.organizer}</span>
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
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 space-y-1.5">
                            {parsedHighlights.map((h, hi) => (
                              <div key={hi} className="flex items-start gap-2">
                                <CheckCircle className="h-3.5 w-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                                <span className="text-sm text-gray-600 dark:text-gray-400">{h}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Expand/Collapse toggle */}
                    {(event.description || parsedHighlights.length > 0) && (
                      <button
                        onClick={() => toggleExpand(event.id)}
                        className="mt-3 flex items-center gap-1 text-xs font-medium text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 transition-colors"
                      >
                        {isExpanded ? (
                          <>Show Less <ChevronUp className="h-3 w-3" /></>
                        ) : (
                          <>View Details <ChevronDown className="h-3 w-3" /></>
                        )}
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
