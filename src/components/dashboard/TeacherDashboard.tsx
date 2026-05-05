'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardCheck,
  Users,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarDays,
  MapPin,
  AlertCircle,
  Bell,
  GraduationCap,
  Sparkles,
  Activity,
  CircleDot,
} from 'lucide-react';

interface TeacherDashboardData {
  assignedClasses: Array<{ id: string; name: string; section: string; grade: number }>;
  todayAttendanceStatus: Array<{ classId: string; className: string; done: boolean }>;
  upcomingExams: Array<{ id: string; name: string; date: string; subject: string; className: string }>;
}

const statCardAccents: Array<{ color: string; gradient: string; hoverShadow: string; iconRing: string }> = [
  { color: 'border-l-emerald-500', gradient: 'from-emerald-500/5 to-transparent', hoverShadow: 'hover:shadow-emerald-500/10 hover:shadow-lg', iconRing: 'ring-emerald-50' },
  { color: 'border-l-teal-500', gradient: 'from-teal-500/5 to-transparent', hoverShadow: 'hover:shadow-teal-500/10 hover:shadow-lg', iconRing: 'ring-teal-50' },
  { color: 'border-l-amber-500', gradient: 'from-amber-500/5 to-transparent', hoverShadow: 'hover:shadow-amber-500/10 hover:shadow-lg', iconRing: 'ring-amber-50' },
  { color: 'border-l-rose-500', gradient: 'from-rose-500/5 to-transparent', hoverShadow: 'hover:shadow-rose-500/10 hover:shadow-lg', iconRing: 'ring-rose-50' },
];

const subjectColors: Record<string, { bg: string; text: string; border: string; ring: string; gradient: string }> = {
  MATH: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-50', gradient: 'from-emerald-500 to-emerald-600' },
  SCI: { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200', ring: 'ring-teal-50', gradient: 'from-teal-500 to-teal-600' },
  ENG: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', ring: 'ring-amber-50', gradient: 'from-amber-500 to-amber-600' },
  HIN: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200', ring: 'ring-rose-50', gradient: 'from-rose-500 to-rose-600' },
  SST: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', ring: 'ring-orange-50', gradient: 'from-orange-500 to-orange-600' },
  Mathematics: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-50', gradient: 'from-emerald-500 to-emerald-600' },
  Science: { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200', ring: 'ring-teal-50', gradient: 'from-teal-500 to-teal-600' },
  English: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', ring: 'ring-amber-50', gradient: 'from-amber-500 to-amber-600' },
  Hindi: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200', ring: 'ring-rose-50', gradient: 'from-rose-500 to-rose-600' },
  'Social Studies': { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', ring: 'ring-orange-50', gradient: 'from-orange-500 to-orange-600' },
};

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

/* ── Attendance Progress Ring ── */
function AttendanceRing({ done, total }: { done: number; total: number }) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const progress = (percent / 100) * circumference;
  const offset = circumference - progress;
  const color = percent === 100 ? '#10b981' : percent >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative flex-shrink-0">
      <svg className="h-16 w-16" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#f3f4f6" strokeWidth="10" />
        <motion.circle
          cx="50" cy="50" r={radius} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-sm font-bold text-gray-900"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {done}/{total}
        </motion.span>
        <span className="text-[7px] text-gray-400 uppercase tracking-wider">Done</span>
      </div>
    </div>
  );
}

export default function TeacherDashboard() {
  const { navigate, user } = useStore();
  const [data, setData] = useState<TeacherDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [homeworkCount, setHomeworkCount] = useState<number>(0);
  const [recentHomework, setRecentHomework] = useState<Array<{
    id: string;
    title: string;
    dueDate: string;
    subject: { name: string; code: string };
    class: { name: string; section: string };
  }>>([]);
  const [todayTimetable, setTodayTimetable] = useState<Array<{ subject: string; time: string; room: string; subjectCode?: string }>>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const d = await apiFetch<TeacherDashboardData>('/api/dashboard/stats');
        setData(d);
      } catch {
        setData({
          assignedClasses: [
            { id: '1', name: 'Class 10', section: 'A', grade: 10 },
            { id: '2', name: 'Class 9', section: 'B', grade: 9 },
            { id: '3', name: 'Class 8', section: 'A', grade: 8 },
          ],
          todayAttendanceStatus: [
            { classId: '1', className: 'Class 10-A', done: true },
            { classId: '2', className: 'Class 9-B', done: false },
            { classId: '3', className: 'Class 8-A', done: false },
          ],
          upcomingExams: [
            { id: '1', name: 'Mid-Term', date: '2025-06-15', subject: 'Mathematics', className: 'Class 10-A' },
            { id: '2', name: 'Unit Test 3', date: '2025-06-10', subject: 'Science', className: 'Class 9-B' },
          ],
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();

    apiFetch<any[]>('/api/homework').then((hw) => {
      setHomeworkCount(hw.length);
      setRecentHomework(hw.slice(0, 3).map((h: any) => ({
        id: h.id,
        title: h.title,
        dueDate: h.dueDate,
        subject: h.subject || { name: '—', code: '' },
        class: h.class || { name: '—', section: '' },
      })));
    }).catch(() => {});

    const dayMap: Record<number, string> = { 1: 'MON', 2: 'TUE', 3: 'WED', 4: 'THU', 5: 'FRI' };
    const todayDay = dayMap[new Date().getDay()];
    if (todayDay) {
      apiFetch<any[]>('/api/classes').then((classes) => {
        if (classes.length > 0) {
          apiFetch<any[]>(`/api/timetable?classId=${classes[0].id}&day=${todayDay}`).then((slots) => {
            setTodayTimetable(slots.slice(0, 4).map((s: any) => ({
              subject: s.subject?.name || '—',
              subjectCode: s.subject?.code || '',
              time: `${s.startTime || ''} - ${s.endTime || ''}`,
              room: s.room || '-',
            })));
          }).catch(() => {});
        }
      }).catch(() => {});
    }
  }, []);

  const doneCount = data?.todayAttendanceStatus.filter((s) => s.done).length ?? 0;
  const totalCount = data?.todayAttendanceStatus.length ?? 0;

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const getSubjectColor = (name: string) => {
    return subjectColors[name] || subjectColors['Mathematics'] || { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200', ring: 'ring-gray-50', gradient: 'from-gray-500 to-gray-600' };
  };

  const getHour = () => {
    const h = today.getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Generate activity timeline data
  const timelineItems = [
    { icon: CheckCircle2, label: 'Attendance marked for Class 10-A', time: '8:45 AM', color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { icon: BookOpen, label: 'New homework assigned to Class 9-B', time: '10:30 AM', color: 'text-amber-600', bg: 'bg-amber-100' },
    { icon: FileText, label: 'Mid-term exam paper submitted', time: 'Yesterday', color: 'text-teal-600', bg: 'bg-teal-100' },
    { icon: GraduationCap, label: 'Class 8-A test results published', time: '2 days ago', color: 'text-violet-600', bg: 'bg-violet-100' },
  ];

  return (
    <div className="space-y-6">
      {/* Header with greeting */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4 }}>
        <h1 className="text-xl font-bold text-gray-900">{getHour()}, {user?.name}</h1>
        <div className="flex items-center gap-1.5 mt-1">
          <Calendar className="h-3.5 w-3.5 text-emerald-600" />
          <p className="text-sm text-gray-500">{formattedDate}</p>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'My Classes', value: loading ? '...' : data?.assignedClasses.length ?? 0, icon: Users, iconColor: 'text-emerald-600', iconBg: 'bg-emerald-100' },
          { title: 'Attendance Done', value: loading ? '...' : `${doneCount}/${totalCount}`, subtitle: 'Today', icon: CheckCircle2, iconColor: 'text-teal-600', iconBg: 'bg-teal-100' },
          { title: 'Upcoming Exams', value: loading ? '...' : data?.upcomingExams.length ?? 0, icon: FileText, iconColor: 'text-amber-600', iconBg: 'bg-amber-100' },
          { title: 'My Homework', value: homeworkCount, icon: BookOpen, iconColor: 'text-rose-600', iconBg: 'bg-rose-100' },
        ].map((stat, idx) => (
          <motion.div
            key={stat.title}
            {...fadeInUp}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
            whileHover={{ y: -2, transition: { duration: 0.2 } }}
            className={`rounded-xl border border-gray-100 bg-gradient-to-br ${statCardAccents[idx].gradient} border-l-4 ${statCardAccents[idx].color} shadow-sm ${statCardAccents[idx].hoverShadow} transition-all duration-300 p-4 cursor-default`}
          >
            <div className="flex items-center gap-4">
              <motion.div
                className={`flex h-12 w-12 items-center justify-center rounded-xl shrink-0 ring-4 ${statCardAccents[idx].iconRing} ${stat.iconBg}`}
                whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}
                transition={{ duration: 0.3 }}
              >
                <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
              </motion.div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{stat.title}</p>
                {loading && idx < 3 ? (
                  <Skeleton className="h-8 w-20 mt-1" />
                ) : (
                  <p className="text-2xl font-bold text-gray-900 mt-0.5 tabular-nums">{stat.value}</p>
                )}
                {stat.subtitle && (
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{stat.subtitle}</p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Today's Attendance with Progress Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.35 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 ring-4 ring-emerald-50">
                  <ClipboardCheck className="h-4 w-4 text-emerald-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">Today&apos;s Attendance</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('attendance')} className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {!loading && (
                <div className="flex items-center gap-4 mb-4 p-3 rounded-xl bg-gradient-to-r from-emerald-50/80 to-teal-50/50 border border-emerald-100/50">
                  <AttendanceRing done={doneCount} total={totalCount} />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {doneCount === totalCount ? 'All done! ✨' : `${totalCount - doneCount} remaining`}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {doneCount === totalCount
                        ? 'Great job completing attendance for all classes today.'
                        : 'Tap the Mark button to complete pending attendance.'}
                    </p>
                    <div className="mt-2 h-1.5 rounded-full bg-gray-200 overflow-hidden w-40">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${totalCount > 0 ? (doneCount / totalCount) * 100 : 0}%` }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                      />
                    </div>
                  </div>
                </div>
              )}
              {loading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
                </div>
              ) : (
                <div className="space-y-2">
                  {data?.todayAttendanceStatus.map((s, idx) => (
                    <motion.div
                      key={s.classId}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + idx * 0.06 }}
                      className="flex items-center justify-between rounded-xl border border-gray-100 p-3 hover:bg-gray-50/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-lg shrink-0 ${s.done ? 'bg-emerald-100 ring-2 ring-emerald-50' : 'bg-gray-100 ring-2 ring-gray-50'}`}>
                          <motion.div
                            initial={s.done ? { scale: 0 } : undefined}
                            animate={s.done ? { scale: 1 } : undefined}
                            transition={{ type: 'spring', delay: 0.5 + idx * 0.1 }}
                          >
                            <ClipboardCheck className={`h-4 w-4 ${s.done ? 'text-emerald-600' : 'text-gray-400'}`} />
                          </motion.div>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-900">{s.className}</span>
                          <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">{s.done ? 'Completed' : 'Pending'}</p>
                        </div>
                      </div>
                      {s.done ? (
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 border-0 font-semibold shadow-sm">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Done
                        </Badge>
                      ) : (
                        <motion.div whileTap={{ scale: 0.95 }}>
                          <Button
                            size="sm"
                            className="text-xs h-8 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white border-0 shadow-sm shadow-emerald-500/20 px-3"
                            onClick={() => {
                              useStore.getState().setSelectedClass(s.classId);
                              navigate('attendance');
                            }}
                          >
                            <Clock className="h-3 w-3 mr-1" /> Mark
                          </Button>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Today's Schedule with Subject Colors */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.4 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 ring-4 ring-teal-50">
                  <CalendarDays className="h-4 w-4 text-teal-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">Today&apos;s Schedule</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('timetable')} className="text-teal-600 hover:text-teal-700 hover:bg-teal-50">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {todayTimetable.length > 0 ? (
                <div className="space-y-2">
                  {todayTimetable.map((cls, idx) => {
                    const sColor = getSubjectColor(cls.subject);
                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + idx * 0.08 }}
                        className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 hover:bg-gray-50/50 transition-all duration-200 group"
                      >
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ring-2 ${sColor.ring} ${sColor.bg} group-hover:scale-110 transition-transform duration-200`}>
                          <BookOpen className={`h-4 w-4 ${sColor.text}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-gray-900">{cls.subject}</p>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium ${sColor.bg} ${sColor.text}`}>
                              P{idx + 1}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                            <Clock className="h-3 w-3" />
                            <span>{cls.time}</span>
                            <span className="text-gray-300">|</span>
                            <MapPin className="h-3 w-3" />
                            <span>{cls.room}</span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">No classes today</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Exam Schedule & Recent Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Upcoming Exams */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.45 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 ring-4 ring-amber-50">
                  <FileText className="h-4 w-4 text-amber-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">Exam Schedule</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('exams')} className="text-amber-600 hover:text-amber-700 hover:bg-amber-50">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  {[1, 2].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
                </div>
              ) : data?.upcomingExams && data.upcomingExams.length > 0 ? (
                <div className="space-y-2">
                  {data.upcomingExams.map((exam, idx) => {
                    const eColor = getSubjectColor(exam.subject);
                    return (
                      <motion.div
                        key={exam.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.55 + idx * 0.08 }}
                        whileHover={{ x: 4 }}
                        className="flex items-center justify-between rounded-xl border border-gray-100 p-3 hover:bg-gray-50 cursor-pointer transition-all duration-200"
                        onClick={() => navigate('exams')}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ring-2 ${eColor.ring} ${eColor.bg}`}>
                            <FileText className={`h-4 w-4 ${eColor.text}`} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{exam.name} — {exam.subject}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs text-gray-500">{exam.className}</span>
                              <span className="text-gray-300">·</span>
                              <span className="text-xs text-gray-400">
                                {new Date(exam.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </span>
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-gray-300" />
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-6">No upcoming exams</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity Timeline */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.5 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 ring-4 ring-violet-50">
                  <Activity className="h-4 w-4 text-violet-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">Recent Activity</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-4 top-3 bottom-3 w-px bg-gradient-to-b from-emerald-200 via-amber-200 to-gray-200" />
                <div className="space-y-1">
                  {timelineItems.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + idx * 0.1 }}
                      className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-gray-50/50 transition-colors"
                    >
                      <div className={`relative flex h-8 w-8 items-center justify-center rounded-full ${item.bg} shrink-0 ring-2 ring-white z-10 shadow-sm`}>
                        <item.icon className={`h-3.5 w-3.5 ${item.color}`} />
                      </div>
                      <div className="flex-1 min-w-0 pt-0.5">
                        <p className="text-sm text-gray-700">{item.label}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{item.time}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Homework */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.55 }}>
        <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 ring-4 ring-rose-50">
                <BookOpen className="h-4 w-4 text-rose-600" />
              </div>
              <CardTitle className="text-base font-semibold text-gray-900">Recent Homework</CardTitle>
            </div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.7 }}
            >
              <Badge className="bg-rose-100 text-rose-700 border-rose-200 border-0 font-bold text-sm px-2.5">{homeworkCount}</Badge>
            </motion.div>
          </CardHeader>
          <CardContent>
            {recentHomework.length > 0 ? (
              <div className="space-y-2">
                {recentHomework.map((hw, idx) => {
                  const colors = getSubjectColor(hw.subject?.name || hw.subject?.code || '');
                  return (
                    <motion.div
                      key={hw.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + idx * 0.08 }}
                      whileHover={{ x: 4 }}
                      className="flex items-center justify-between rounded-xl border border-gray-100 p-3 hover:bg-gray-50 cursor-pointer transition-all duration-200"
                      onClick={() => navigate('homework')}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ring-2 ${colors.ring} ${colors.bg}`}>
                          <BookOpen className={`h-4 w-4 ${colors.text}`} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{hw.title}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                            <span className={`font-medium ${colors.text}`}>{hw.subject?.name}</span>
                            <span className="text-gray-300">·</span>
                            <span>{hw.class?.name} {hw.class?.section}</span>
                            <span className="text-gray-300">·</span>
                            <span>Due {new Date(hw.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-40" />
                </motion.div>
                <p className="text-sm">No homework assigned</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
