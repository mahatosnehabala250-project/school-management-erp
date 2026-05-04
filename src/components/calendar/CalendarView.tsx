'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch, apiPost } from '@/lib/api';
import { useStore } from '@/store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
} from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  eventType: string;
  startDate: string;
  endDate: string | null;
  isAllDay: boolean;
  color: string;
  createdAt: string;
  updatedAt: string;
}

const EVENT_TYPE_CONFIG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  HOLIDAY: { label: 'Holiday', color: 'text-red-500', bg: 'bg-red-50 border-red-200', dot: 'bg-red-500' },
  EXAM: { label: 'Exam', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', dot: 'bg-amber-500' },
  EVENT: { label: 'Event', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
  MEETING: { label: 'Meeting', color: 'text-violet-600', bg: 'bg-violet-50 border-violet-200', dot: 'bg-violet-500' },
  OTHER: { label: 'Other', color: 'text-gray-500', bg: 'bg-gray-50 border-gray-200', dot: 'bg-gray-400' },
};

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function isSameDay(d1: Date, d2: Date): boolean {
  return d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();
}

function isDateInRange(date: Date, start: Date, end: Date): boolean {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  return d >= s && d <= e;
}

export default function CalendarView() {
  const { user } = useStore();
  const isAdmin = user?.role === 'ADMIN';

  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);

  // Add event dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formEventType, setFormEventType] = useState('EVENT');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formColor, setFormColor] = useState('#059669');
  const [submitting, setSubmitting] = useState(false);

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Fetch events for the current month
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<CalendarEvent[]>(
        `/api/calendar?month=${currentMonth + 1}&year=${currentYear}`
      );
      setEvents(data);
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  }, [currentMonth, currentYear]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Calendar grid data
  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const days: { date: Date; isCurrentMonth: boolean }[] = [];

    // Previous month trailing days
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        date: new Date(currentYear, currentMonth - 1, daysInPrevMonth - i),
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({
        date: new Date(currentYear, currentMonth, d),
        isCurrentMonth: true,
      });
    }

    // Next month leading days to fill 6 rows
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      days.push({
        date: new Date(currentYear, currentMonth + 1, d),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentMonth, currentYear]);

  // Get events for a specific date
  const getEventsForDate = useCallback((date: Date): CalendarEvent[] => {
    return events.filter((event) => {
      const start = new Date(event.startDate);
      if (event.endDate) {
        return isDateInRange(date, start, new Date(event.endDate));
      }
      return isSameDay(date, start);
    });
  }, [events]);

  // Events to display in the panel
  const displayEvents = useMemo(() => {
    if (selectedDate) {
      return getEventsForDate(selectedDate);
    }
    // Upcoming events for the current month
    const today = new Date();
    return events
      .filter((e) => new Date(e.startDate) >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
      .slice(0, 10);
  }, [selectedDate, events, getEventsForDate]);

  const today = new Date();

  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    setSelectedDate(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    setSelectedDate(null);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
  };

  const resetForm = () => {
    setFormTitle('');
    setFormDescription('');
    setFormEventType('EVENT');
    setFormStartDate('');
    setFormEndDate('');
    setFormColor('#059669');
  };

  const openAddDialog = () => {
    if (selectedDate) {
      const y = selectedDate.getFullYear();
      const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const d = String(selectedDate.getDate()).padStart(2, '0');
      setFormStartDate(`${y}-${m}-${d}`);
    }
    resetForm();
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formTitle || !formStartDate) return;
    setSubmitting(true);
    try {
      await apiPost('/api/calendar', {
        title: formTitle,
        description: formDescription || undefined,
        eventType: formEventType,
        startDate: formStartDate,
        endDate: formEndDate || undefined,
        color: formColor,
      });
      setDialogOpen(false);
      resetForm();
      fetchEvents();
    } catch (err) {
      console.error('Failed to create event:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const eventTypeConfig = EVENT_TYPE_CONFIG[formEventType] || EVENT_TYPE_CONFIG.EVENT;
  const defaultColorForType: Record<string, string> = {
    HOLIDAY: '#ef4444',
    EXAM: '#f59e0b',
    EVENT: '#059669',
    MEETING: '#8b5cf6',
    OTHER: '#6b7280',
  };

  const panelTitle = selectedDate
    ? formatFullDate(selectedDate.toISOString())
    : 'Upcoming Events';

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <CalendarIcon className="h-7 w-7 text-emerald-600" />
            Academic Calendar
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">School events, holidays, exams & more</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
          {isAdmin && (
            <Button size="sm" onClick={openAddDialog} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-1" />
              Add Event
            </Button>
          )}
        </div>
      </div>

      {/* Main layout: Calendar + Event Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-2"
        >
          <Card className="border-0 shadow-sm rounded-xl overflow-hidden p-0">
            {/* Month Navigation */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
              <Button
                variant="ghost"
                size="icon"
                onClick={prevMonth}
                className="h-9 w-9 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={nextMonth}
                className="h-9 w-9 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-gray-100 dark:border-gray-800">
              {DAYS_OF_WEEK.map((day) => (
                <div
                  key={day}
                  className="py-2.5 text-center text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            {loading ? (
              <div className="grid grid-cols-7">
                {Array.from({ length: 42 }).map((_, i) => (
                  <div key={i} className="h-20 md:h-24 border-b border-r border-gray-50 p-1">
                    <div className="h-5 w-5 rounded-full bg-gray-100 animate-pulse mx-auto mt-1" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-7">
                {calendarDays.map((dayInfo, idx) => {
                  const date = dayInfo.date;
                  const dayEvents = getEventsForDate(date);
                  const isToday = isSameDay(date, today);
                  const isSelected = selectedDate ? isSameDay(date, selectedDate) : false;

                  return (
                    <button
                      key={idx}
                      onClick={() => handleDayClick(date)}
                      className={`
                        relative h-20 md:h-24 border-b border-r border-gray-50 p-1.5 text-left
                        transition-colors duration-150 cursor-pointer group
                        ${!dayInfo.isCurrentMonth ? 'bg-gray-50/50 dark:bg-gray-800/50' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}
                        ${isSelected ? 'bg-emerald-50 dark:bg-emerald-900/30 ring-2 ring-inset ring-emerald-400 dark:ring-emerald-600' : ''}
                      `}
                    >
                      <span
                        className={`
                          inline-flex items-center justify-center h-7 w-7 rounded-full text-sm font-medium
                          transition-colors
                          ${!dayInfo.isCurrentMonth ? 'text-gray-300 dark:text-gray-600' : 'text-gray-700 dark:text-gray-300'}
                          ${isToday && dayInfo.isCurrentMonth ? 'bg-emerald-600 text-white font-bold' : ''}
                          ${isSelected && !isToday && dayInfo.isCurrentMonth ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : ''}
                        `}
                      >
                        {date.getDate()}
                      </span>

                      {/* Event indicators */}
                      {dayInfo.isCurrentMonth && dayEvents.length > 0 && (
                        <div className="mt-0.5 flex flex-wrap gap-0.5">
                          {dayEvents.slice(0, 3).map((event) => (
                            <span
                              key={event.id}
                              className="h-1.5 w-1.5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: event.color }}
                            />
                          ))}
                          {dayEvents.length > 3 && (
                            <span className="text-[9px] text-gray-400 dark:text-gray-500 font-medium ml-0.5">
                              +{dayEvents.length - 3}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Event title preview on desktop */}
                      {dayInfo.isCurrentMonth && dayEvents.length > 0 && (
                        <div className="hidden md:block mt-0.5 truncate">
                          <span className="text-[10px] font-medium text-gray-500 truncate block">
                            {dayEvents[0].title}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        </motion.div>

        {/* Event List Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="lg:col-span-1"
        >
          <Card className="border-0 shadow-sm rounded-xl p-0 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{panelTitle}</h3>
              {selectedDate && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDate(null)}
                  className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 h-7 px-2"
                >
                  Show upcoming
                </Button>
              )}
            </div>

            <div className="max-h-[480px] overflow-y-auto">
              {displayEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <CalendarIcon className="h-10 w-10 text-gray-200 dark:text-gray-700 mb-3" />
                  <p className="text-sm text-gray-400 dark:text-gray-500">
                    {selectedDate
                      ? 'No events on this day'
                      : 'No upcoming events'}
                  </p>
                  {selectedDate && isAdmin && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 text-xs"
                      onClick={openAddDialog}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Event
                    </Button>
                  )}
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  <div className="p-3 space-y-2">
                    {displayEvents.map((event) => {
                      const config = EVENT_TYPE_CONFIG[event.eventType] || EVENT_TYPE_CONFIG.OTHER;
                      const start = new Date(event.startDate);
                      const end = event.endDate ? new Date(event.endDate) : null;
                      const isMultiDay = end && !isSameDay(start, end);

                      return (
                        <motion.div
                          key={event.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className={`
                            rounded-lg border p-3 cursor-pointer transition-all duration-200
                            hover:shadow-sm ${config.bg}
                          `}
                          style={{ borderLeftWidth: '3px', borderLeftColor: event.color }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-semibold text-gray-900 truncate">
                                {event.title}
                              </h4>
                              {event.description && (
                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                                  {event.description}
                                </p>
                              )}
                            </div>
                            <Badge
                              variant="outline"
                              className={`
                                text-[10px] px-1.5 py-0 font-medium flex-shrink-0
                                border-current/20 ${config.color}
                              `}
                            >
                              {config.label}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-3 mt-2">
                            <div className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500">
                              <Clock className="h-3 w-3" />
                              {isMultiDay
                                ? `${formatDate(event.startDate)} – ${formatDate(event.endDate!)}`
                                : formatDate(event.startDate)}
                            </div>
                            {event.isAllDay && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                                All Day
                              </Badge>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </AnimatePresence>
              )}
            </div>

            {/* Legend */}
            <div className="border-t border-gray-100 px-5 py-3">
              <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-semibold mb-2">
                Event Types
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(EVENT_TYPE_CONFIG).map(([type, cfg]) => (
                  <div key={type} className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                    <span className="text-[11px] text-gray-500">{cfg.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Add Event Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Calendar Event</DialogTitle>
            <DialogDescription>
              Create a new event on the academic calendar. This will be visible to all users.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="event-title">Title</Label>
              <Input
                id="event-title"
                placeholder="e.g. Republic Day Holiday"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="event-desc">Description</Label>
              <Textarea
                id="event-desc"
                placeholder="Optional details about the event..."
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Event Type</Label>
                <Select value={formEventType} onValueChange={(val) => {
                  setFormEventType(val);
                  setFormColor(defaultColorForType[val] || '#059669');
                }}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(EVENT_TYPE_CONFIG).map(([type, cfg]) => (
                      <SelectItem key={type} value={type}>
                        {cfg.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex items-center gap-2 h-9">
                  <input
                    type="color"
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value)}
                    className="h-9 w-12 rounded-md border border-gray-200 cursor-pointer p-0.5"
                  />
                  <span className="text-xs text-gray-400 font-mono">{formColor}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={formStartDate}
                  onChange={(e) => setFormStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">End Date</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={formEndDate}
                  onChange={(e) => setFormEndDate(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!formTitle || !formStartDate || submitting}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {submitting ? 'Creating...' : 'Create Event'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
