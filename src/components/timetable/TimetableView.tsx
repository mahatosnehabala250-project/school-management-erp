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
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import {
  CalendarDays,
  Clock,
  MapPin,
  BookOpen,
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

const subjectColorMap: Record<string, { bg: string; text: string; border: string; light: string }> = {
  MATH: { bg: 'bg-emerald-600', text: 'text-white', border: 'border-emerald-200', light: 'bg-emerald-50' },
  SCI: { bg: 'bg-teal-600', text: 'text-white', border: 'border-teal-200', light: 'bg-teal-50' },
  ENG: { bg: 'bg-amber-600', text: 'text-white', border: 'border-amber-200', light: 'bg-amber-50' },
  HIN: { bg: 'bg-rose-600', text: 'text-white', border: 'border-rose-200', light: 'bg-rose-50' },
  SST: { bg: 'bg-orange-600', text: 'text-white', border: 'border-orange-200', light: 'bg-orange-50' },
};

const defaultColors = { bg: 'bg-gray-600', text: 'text-white', border: 'border-gray-200', light: 'bg-gray-50' };

export default function TimetableView() {
  const { user } = useStore();
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Fetch classes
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
        // fallback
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

  // Group slots by day
  const slotsByDay: Record<string, TimetableSlot[]> = {};
  for (const day of DAYS) {
    slotsByDay[day] = slots.filter(s => s.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  // Get all unique time periods
  const allPeriods = DAYS.reduce<string[]>((acc, day) => {
    for (const slot of slotsByDay[day]) {
      if (!acc.includes(`${slot.startTime}-${slot.endTime}`)) {
        acc.push(`${slot.startTime}-${slot.endTime}`);
      }
    }
    return acc;
  }, []).sort();

  const today = new Date();
  const todayDayIndex = today.getDay(); // 0=Sun, 1=Mon, ...
  const todayDay = todayDayIndex >= 1 && todayDayIndex <= 5 ? DAYS[todayDayIndex - 1] : null;

  const isMultipleClasses = classes.length > 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100">
            <CalendarDays className="h-5 w-5 text-teal-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Class Timetable</h1>
            <p className="text-sm text-gray-500">Weekly class schedule</p>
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
      </div>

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
            <CalendarDays className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-gray-500 font-medium">No timetable configured</p>
            <p className="text-sm text-gray-400 mt-1">Timetable will appear here once set up</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop: Full grid view */}
          <div className="hidden md:block">
            <div className="rounded-xl border border-gray-100 overflow-hidden shadow-sm bg-white">
              {/* Day headers */}
              <div className="grid grid-cols-6 bg-gray-50">
                <div className="p-3 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-r border-gray-100">
                  Time
                </div>
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className={`p-3 text-xs font-semibold uppercase tracking-wider border-b border-gray-100 text-center ${
                      todayDay === day
                        ? 'bg-teal-50 text-teal-700 border-b-2 border-b-teal-500'
                        : 'text-gray-500'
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
                return (
                  <div key={period} className="grid grid-cols-6">
                    <div className="p-2 text-xs text-gray-500 border-b border-r border-gray-100 flex items-center justify-center min-h-[72px]">
                      <div className="text-center">
                        <p className="font-medium">{startTime}</p>
                        <p className="text-gray-400">{endTime}</p>
                      </div>
                    </div>
                    {DAYS.map((day) => {
                      const slot = slotsByDay[day].find(
                        (s) => s.startTime === startTime && s.endTime === endTime
                      );
                      const colors = slot ? (subjectColorMap[slot.subject.code] || defaultColors) : defaultColors;
                      const isToday = todayDay === day;

                      return (
                        <motion.div
                          key={`${day}-${period}`}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.2, delay: periodIdx * 0.03 }}
                          className={`p-1.5 border-b border-gray-100 min-h-[72px] ${isToday ? 'bg-teal-50/30' : ''}`}
                        >
                          {slot ? (
                            <div
                              className={`rounded-lg p-2 h-full ${colors.bg} text-white shadow-sm hover:shadow-md transition-shadow`}
                            >
                              <p className="text-xs font-bold leading-tight">{slot.subject.name}</p>
                              <div className="flex items-center gap-1 mt-1">
                                <Clock className="h-3 w-3 opacity-80" />
                                <span className="text-[10px] opacity-80">{slot.startTime}</span>
                              </div>
                              {slot.room && (
                                <div className="flex items-center gap-1 mt-0.5">
                                  <MapPin className="h-3 w-3 opacity-80" />
                                  <span className="text-[10px] opacity-80">{slot.room}</span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="h-full rounded-lg bg-gray-50" />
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
                  <div className={`flex items-center gap-2 mb-2 ${isToday ? 'text-teal-700' : 'text-gray-700'}`}>
                    <h3 className="text-sm font-bold">{DAY_LABELS[day]}</h3>
                    {isToday && <Badge className="bg-teal-500 text-white border-0 text-[10px] px-1.5 py-0">Today</Badge>}
                  </div>
                  <div className="space-y-2">
                    {daySlots.map((slot) => {
                      const colors = subjectColorMap[slot.subject.code] || defaultColors;
                      return (
                        <div key={slot.id} className={`rounded-xl border ${colors.border} ${colors.light} p-3`}>
                          <div className="flex items-center gap-3">
                            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${colors.bg} text-white shrink-0`}>
                              <BookOpen className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-gray-900">{slot.subject.name}</p>
                              <div className="flex items-center gap-3 mt-0.5">
                                <span className="flex items-center gap-1 text-xs text-gray-500">
                                  <Clock className="h-3 w-3" />
                                  {slot.startTime} - {slot.endTime}
                                </span>
                                {slot.room && (
                                  <span className="flex items-center gap-1 text-xs text-gray-500">
                                    <MapPin className="h-3 w-3" />
                                    {slot.room}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <span className="text-xs text-gray-500 font-medium">Subjects:</span>
            {Object.entries(subjectColorMap).map(([code, colors]) => (
              <div key={code} className="flex items-center gap-1.5">
                <div className={`h-3 w-3 rounded-full ${colors.bg}`} />
                <span className="text-xs text-gray-600">{code}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
