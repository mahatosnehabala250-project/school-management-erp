'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import {
  CalendarDays,
  Clock,
  MapPin,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface TimetableSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string | null;
  subject: { id: string; name: string; code: string };
}

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
const DAY_LABELS: Record<string, string> = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THU: 'Thursday',
  FRI: 'Friday',
};

const subjectColorMap: Record<string, { bg: string; text: string; border: string; light: string; hoverBg: string }> = {
  MATH: { bg: 'bg-emerald-600', text: 'text-white', border: 'border-emerald-200', light: 'bg-emerald-50', hoverBg: 'hover:bg-emerald-700' },
  SCI: { bg: 'bg-teal-600', text: 'text-white', border: 'border-teal-200', light: 'bg-teal-50', hoverBg: 'hover:bg-teal-700' },
  ENG: { bg: 'bg-amber-600', text: 'text-white', border: 'border-amber-200', light: 'bg-amber-50', hoverBg: 'hover:bg-amber-700' },
  HIN: { bg: 'bg-rose-600', text: 'text-white', border: 'border-rose-200', light: 'bg-rose-50', hoverBg: 'hover:bg-rose-700' },
  SST: { bg: 'bg-orange-600', text: 'text-white', border: 'border-orange-200', light: 'bg-orange-50', hoverBg: 'hover:bg-orange-700' },
};

const defaultColors = { bg: 'bg-gray-600', text: 'text-white', border: 'border-gray-200', light: 'bg-gray-50', hoverBg: 'hover:bg-gray-700' };

function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h = hours % 12 || 12;
  return `${h}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

function getCurrentPeriod(): string | null {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentMinutes = hours * 60 + minutes;

  // Common school period times
  const periods = [
    { start: '08:00', end: '08:45' },
    { start: '08:45', end: '09:30' },
    { start: '09:45', end: '10:30' },
    { start: '10:30', end: '11:15' },
    { start: '11:30', end: '12:15' },
    { start: '12:15', end: '13:00' },
    { start: '14:00', end: '14:45' },
    { start: '14:45', end: '15:30' },
  ];

  for (const p of periods) {
    const [sh, sm] = p.start.split(':').map(Number);
    const [eh, em] = p.end.split(':').map(Number);
    const startMins = sh * 60 + sm;
    const endMins = eh * 60 + em;
    if (currentMinutes >= startMins && currentMinutes <= endMins) {
      return `${p.start}-${p.end}`;
    }
  }
  return null;
}

export default function TimetableView() {
  const { user } = useStore();
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    async function fetchClasses() {
      try {
        let classData: ClassOption[];
        if (user?.role === 'STUDENT') {
          const profile = await apiFetch<{ classId: string; class: ClassOption }>('/api/auth/me');
          classData = [profile.class];
          setSelectedClassId(profile.classId);
        } else if (user?.role === 'PARENT') {
          const parent = await apiFetch<{ children: Array<{ classId: string; class: ClassOption }> }>('/api/auth/me');
          classData = parent.children.map(c => c.class);
          if (classData.length > 0) setSelectedClassId(classData[0].id);
        } else {
          classData = await apiFetch<ClassOption[]>('/api/classes');
          if (classData.length > 0) setSelectedClassId(classData[0].id);
        }
        setClasses(classData);
      } catch {
        try {
          const data = await apiFetch<ClassOption[]>('/api/classes');
          setClasses(data);
          if (data.length > 0) setSelectedClassId(data[0].id);
        } catch {
          setClasses([]);
        }
      } finally {
        setInitialLoading(false);
      }
    }
    fetchClasses();
  }, [user?.role]);

  const fetchTimetable = useCallback(async (classId: string) => {
    if (!classId) return;
    setLoading(true);
    try {
      const data = await apiFetch<TimetableSlot[]>(`/api/timetable?classId=${classId}`);
      setSlots(data);
    } catch {
      setSlots([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchTimetable(selectedClassId);
    }
  }, [selectedClassId, fetchTimetable]);

  const slotsByDay: Record<string, TimetableSlot[]> = {};
  for (const day of DAYS) {
    slotsByDay[day] = slots.filter(s => s.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  const allPeriods = DAYS.reduce<string[]>((acc, day) => {
    for (const slot of slotsByDay[day]) {
      if (!acc.includes(`${slot.startTime}-${slot.endTime}`)) {
        acc.push(`${slot.startTime}-${slot.endTime}`);
      }
    }
    return acc;
  }, []).sort();

  const today = new Date();
  const todayDayIndex = today.getDay();
  const todayDay = todayDayIndex >= 1 && todayDayIndex <= 5 ? DAYS[todayDayIndex - 1] : null;
  const currentPeriod = getCurrentPeriod();

  const isMultipleClasses = classes.length > 1;

  // Count total periods per day
  const totalPeriodsToday = todayDay ? (slotsByDay[todayDay]?.length || 0) : 0;
  const currentPeriodIndex = todayDay ? slotsByDay[todayDay]?.findIndex(s => `${s.startTime}-${s.endTime}` === currentPeriod) : -1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-between flex-wrap gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-900/30">
            <CalendarDays className="h-5 w-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Class Timetable</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Weekly class schedule</p>
          </div>
        </div>
        {isMultipleClasses && (
          <Select value={selectedClassId} onValueChange={setSelectedClassId}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {classes.map((cls) => (
                <SelectItem key={cls.id} value={cls.id}>
                  {cls.name} - {cls.section}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </motion.div>

      {/* Today's Schedule Summary */}
      {todayDay && totalPeriodsToday > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-0 shadow-sm bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/20 border border-teal-100 dark:border-teal-800">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                    Today&apos;s Schedule
                  </span>
                  <Badge className="bg-teal-500 text-white border-0 text-[10px] px-1.5 py-0">
                    {totalPeriodsToday} periods
                  </Badge>
                </div>
                {currentPeriodIndex >= 0 && (
                  <Badge className="bg-emerald-500 text-white border-0 text-[10px] px-1.5 py-0 animate-pulse">
                    Period {currentPeriodIndex + 1} in progress
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Timetable Grid */}
      {initialLoading || loading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-80 w-full rounded-xl" />
            ))}
          </div>
        </div>
      ) : slots.length === 0 ? (
        <Card className="border-0 shadow-sm rounded-xl">
          <CardContent className="py-12 text-center">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-fit mx-auto"
            >
              <CalendarDays className="h-12 w-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
            </motion.div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">No timetable configured</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Timetable will appear here once set up</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop: Full grid view */}
          <div className="hidden md:block">
            <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm bg-white dark:bg-gray-900">
              {/* Day headers */}
              <div className="grid grid-cols-6 bg-gray-50 dark:bg-gray-800/50">
                <div className="p-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-r border-gray-100 dark:border-gray-700">
                  Time
                </div>
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className={`p-3 text-xs font-semibold uppercase tracking-wider border-b border-gray-100 dark:border-gray-700 text-center ${
                      todayDay === day
                        ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 border-b-2 border-b-teal-500'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {DAY_LABELS[day]}
                    {todayDay === day && (
                      <Badge className="ml-1.5 bg-teal-500 text-white border-0 text-[9px] px-1 py-0">Today</Badge>
                    )}
                  </div>
                ))}
              </div>

              {/* Time rows */}
              {allPeriods.map((period, periodIdx) => {
                const [startTime, endTime] = period.split('-');
                const isCurrent = currentPeriod === period;

                return (
                  <div key={period} className={`grid grid-cols-6 ${isCurrent ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''}`}>
                    <div className={`p-2 text-xs border-b border-r border-gray-100 dark:border-gray-700 flex items-center justify-center min-h-[72px] ${isCurrent ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-gray-500 dark:text-gray-400'}`}>
                      <div className="text-center">
                        <p className="font-medium">{formatTime(startTime)}</p>
                        <p className="text-gray-400 dark:text-gray-500">{formatTime(endTime)}</p>
                      </div>
                    </div>
                    {DAYS.map((day) => {
                      const slot = slotsByDay[day].find(
                        (s) => s.startTime === startTime && s.endTime === endTime
                      );
                      const colors = slot ? (subjectColorMap[slot.subject.code] || defaultColors) : defaultColors;
                      const isToday = todayDay === day;
                      const isCurrentSlot = isCurrent && isToday && slot;

                      return (
                        <motion.div
                          key={`${day}-${period}`}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.2, delay: periodIdx * 0.03 }}
                          className={`p-1.5 border-b border-gray-100 dark:border-gray-700 min-h-[72px] ${isToday ? 'bg-teal-50/30 dark:bg-teal-900/10' : ''}`}
                        >
                          {slot ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className={`
                                  rounded-lg p-2 h-full ${colors.bg} text-white shadow-sm ${colors.hoverBg} transition-all duration-200 cursor-default
                                  ${isCurrentSlot ? 'ring-2 ring-white ring-offset-1 ring-offset-emerald-500 shadow-lg' : ''}
                                `}>
                                  <p className="text-xs font-bold leading-tight">{slot.subject.name}</p>
                                  <div className="flex items-center gap-1 mt-1">
                                    <Clock className="h-3 w-3 opacity-80" />
                                    <span className="text-[10px] opacity-80">{slot.startTime} - {slot.endTime}</span>
                                  </div>
                                  {slot.room && (
                                    <div className="flex items-center gap-1 mt-0.5">
                                      <MapPin className="h-3 w-3 opacity-80" />
                                      <span className="text-[10px] opacity-80">{slot.room}</span>
                                    </div>
                                  )}
                                  {isCurrentSlot && (
                                    <div className="mt-1 flex items-center gap-1">
                                      <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                                      <span className="text-[9px] font-semibold">Now</span>
                                    </div>
                                  )}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="font-semibold">{slot.subject.name}</p>
                                <p className="text-xs">{formatTime(slot.startTime)} - {formatTime(slot.endTime)}</p>
                                {slot.room && <p className="text-xs">Room: {slot.room}</p>}
                                {isCurrentSlot && <p className="text-xs text-emerald-400 font-medium">Currently in progress</p>}
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <div className="h-full rounded-lg bg-gray-50 dark:bg-gray-800/30" />
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile: Day-by-day view */}
          <div className="md:hidden space-y-4">
            {DAYS.map((day) => {
              const daySlots = slotsByDay[day];
              const isToday = todayDay === day;

              return (
                <motion.div
                  key={day}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: DAYS.indexOf(day) * 0.05 }}
                >
                  <div className={`flex items-center gap-2 mb-2 ${isToday ? 'text-teal-700 dark:text-teal-300' : 'text-gray-700 dark:text-gray-300'}`}>
                    <h3 className="text-sm font-bold">{DAY_LABELS[day]}</h3>
                    {isToday && <Badge className="bg-teal-500 text-white border-0 text-[10px] px-1.5 py-0">Today</Badge>}
                    {isToday && daySlots.length > 0 && (
                      <span className="text-[10px] text-gray-400">{daySlots.length} periods</span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {daySlots.map((slot, slotIdx) => {
                      const colors = subjectColorMap[slot.subject.code] || defaultColors;
                      const isCurrentSlot = isToday && currentPeriod === `${slot.startTime}-${slot.endTime}`;

                      return (
                        <motion.div
                          key={slot.id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2, delay: DAYS.indexOf(day) * 0.05 + slotIdx * 0.03 }}
                        >
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className={`
                                rounded-xl border ${colors.border} ${colors.light} p-3 transition-all duration-200
                                ${isCurrentSlot ? 'ring-2 ring-emerald-400 dark:ring-emerald-600 shadow-md' : 'hover:shadow-sm'}
                              `}>
                                <div className="flex items-center gap-3">
                                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${colors.bg} text-white shrink-0`}>
                                    <BookOpen className="h-4 w-4" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{slot.subject.name}</p>
                                      {isCurrentSlot && (
                                        <span className="flex items-center gap-1 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-1.5 py-0.5 rounded-full">
                                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                          Now
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-3 mt-0.5">
                                      <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                        <Clock className="h-3 w-3" />
                                        {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                                      </span>
                                      {slot.room && (
                                        <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                          <MapPin className="h-3 w-3" />
                                          {slot.room}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="font-semibold">{slot.subject.name}</p>
                              <p className="text-xs">{formatTime(slot.startTime)} - {formatTime(slot.endTime)}</p>
                              {slot.room && <p className="text-xs">Room: {slot.room}</p>}
                            </TooltipContent>
                          </Tooltip>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Subjects:</span>
            {Object.entries(subjectColorMap).map(([code, colors]) => (
              <div key={code} className="flex items-center gap-1.5">
                <div className={`h-3 w-3 rounded-full ${colors.bg}`} />
                <span className="text-xs text-gray-600 dark:text-gray-400">{code}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
