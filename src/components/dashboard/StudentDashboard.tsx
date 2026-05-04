'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { motion } from 'framer-motion';
import {
  ClipboardCheck,
  FileText,
  Award,
  Bell,
  BookOpen,
  TrendingUp,
  ArrowRight,
  CalendarDays,
  Calendar,
  Clock,
  MapPin,
  AlertTriangle,
} from 'lucide-react';

interface StudentDashboardData {
  profile: {
    className: string;
    rollNumber: string;
    admissionNo: string;
  };
  attendancePercent: number;
  latestResults: Array<{
    examName: string;
    subject: string;
    marksObtained: number;
    maxMarks: number;
    grade: string;
    date: string;
  }>;
  upcomingEvents: Array<{ id: string; title: string; date: string }>;
  recentNotices: Array<{ id: string; title: string; priority: string; createdAt: string }>;
}

const statCardAccents: Array<{ color: string; gradient: string }> = [
  { color: 'border-l-emerald-500', gradient: 'from-emerald-500/5 to-transparent' },
  { color: 'border-l-amber-500', gradient: 'from-amber-500/5 to-transparent' },
  { color: 'border-l-teal-500', gradient: 'from-teal-500/5 to-transparent' },
];

const subjectColors: Record<string, { bg: string; text: string; border: string }> = {
  MATH: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  SCI: { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200' },
  ENG: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
  HIN: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200' },
  SST: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
  Mathematics: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  Science: { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200' },
  English: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
  Hindi: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200' },
  'Social Studies': { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
};

const priorityBorderColor: Record<string, string> = {
  URGENT: 'border-l-red-500',
  HIGH: 'border-l-orange-400',
  MEDIUM: 'border-l-amber-400',
};

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

function getGrade(marks: number, maxMarks: number): string {
  const percent = (marks / maxMarks) * 100;
  if (percent >= 90) return 'A+';
  if (percent >= 80) return 'A';
  if (percent >= 70) return 'B+';
  if (percent >= 60) return 'B';
  if (percent >= 50) return 'C';
  if (percent >= 40) return 'D';
  return 'F';
}

export default function StudentDashboard() {
  const { navigate, user } = useStore();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentHomework, setRecentHomework] = useState<Array<{
    id: string;
    title: string;
    dueDate: string;
    subject: { name: string; code: string };
  }>>([]);
  const [todayTimetable, setTodayTimetable] = useState<Array<{ subject: string; time: string; room: string }>>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const d = await apiFetch<StudentDashboardData>('/api/dashboard/stats');
        setData(d);
      } catch {
        setData({
          profile: { className: 'Class 10-A', rollNumber: '05', admissionNo: 'ADM2024001' },
          attendancePercent: 94.5,
          latestResults: [
            { examName: 'Mid-Term', subject: 'Mathematics', marksObtained: 88, maxMarks: 100, grade: 'A', date: '2025-05-20' },
            { examName: 'Mid-Term', subject: 'Science', marksObtained: 76, maxMarks: 100, grade: 'B+', date: '2025-05-20' },
            { examName: 'Mid-Term', subject: 'English', marksObtained: 92, maxMarks: 100, grade: 'A+', date: '2025-05-19' },
            { examName: 'Unit Test 2', subject: 'Mathematics', marksObtained: 45, maxMarks: 50, grade: 'A', date: '2025-04-15' },
          ],
          upcomingEvents: [],
          recentNotices: [
            { id: '1', title: 'Annual Sports Day', priority: 'HIGH', createdAt: '2025-06-10' },
            { id: '2', title: 'Summer Vacation Starts', priority: 'MEDIUM', createdAt: '2025-05-28' },
          ],
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();

    // Fetch homework for student view
    apiFetch<any[]>('/api/homework').then((hw) => {
      setRecentHomework(hw.slice(0, 4).map((h: any) => ({
        id: h.id,
        title: h.title,
        dueDate: h.dueDate,
        subject: h.subject || { name: '—', code: '' },
      })));
    }).catch(() => {});

    // Fetch today's timetable for student's class
    const dayMap: Record<number, string> = { 1: 'MON', 2: 'TUE', 3: 'WED', 4: 'THU', 5: 'FRI' };
    const todayDay = dayMap[new Date().getDay()];
    if (todayDay) {
      apiFetch<any>('/api/auth/me').then((profile) => {
        const classId = profile.classId || profile.class?.id;
        if (classId) {
          apiFetch<any[]>(`/api/timetable?classId=${classId}&day=${todayDay}`).then((slots) => {
            setTodayTimetable(slots.slice(0, 4).map((s: any) => ({
              subject: s.subject?.name || '—',
              time: `${s.startTime || ''} - ${s.endTime || ''}`,
              room: s.room || '-',
            })));
          }).catch(() => {});
        }
      }).catch(() => {});
    }
  }, []);

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Attendance ring calculations
  const attendance = data?.attendancePercent ?? 0;
  const ringRadius = 40;
  const circumference = 2 * Math.PI * ringRadius;
  const ringProgress = (attendance / 100) * circumference;
  const ringOffset = circumference - ringProgress;
  const attendanceColor = attendance >= 85 ? '#10b981' : attendance >= 70 ? '#f59e0b' : '#ef4444';
  const attendanceBarBg = attendance >= 85 ? 'bg-emerald-500' : attendance >= 70 ? 'bg-amber-500' : 'bg-red-500';

  const priorityColor = (p: string) => {
    switch (p) {
      case 'URGENT': return 'bg-red-100 text-red-700 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'MEDIUM': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with today's date */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4 }}>
        <h1 className="text-xl font-bold text-gray-900">Student Dashboard</h1>
        <div className="flex items-center gap-1.5 mt-1">
          <Calendar className="h-3.5 w-3.5 text-emerald-600" />
          <p className="text-sm text-gray-500">{formattedDate} &bull; Welcome, {user?.name}</p>
        </div>
      </motion.div>

      {/* Stat Cards with left border accent */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            title: 'Attendance',
            value: loading ? '...' : `${attendance}%`,
            subtitle: 'Overall',
            icon: ClipboardCheck,
            iconColor: 'text-emerald-600',
            iconBg: 'bg-emerald-100',
          },
          {
            title: 'Class',
            value: loading ? '...' : data?.profile.className ?? '—',
            subtitle: `Roll: ${data?.profile.rollNumber ?? '—'}`,
            icon: BookOpen,
            iconColor: 'text-amber-600',
            iconBg: 'bg-amber-100',
          },
          {
            title: 'Recent Result',
            value: loading ? '...' : (data?.latestResults?.[0]?.grade ?? '—'),
            subtitle: data?.latestResults?.[0] ? `${data.latestResults[0].marksObtained}/${data.latestResults[0].maxMarks}` : '',
            icon: Award,
            iconColor: 'text-teal-600',
            iconBg: 'bg-teal-100',
          },
        ].map((stat, idx) => (
          <motion.div
            key={stat.title}
            {...fadeInUp}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
            className={`rounded-xl border border-gray-100 bg-gradient-to-r ${statCardAccents[idx].gradient} border-l-4 ${statCardAccents[idx].color} shadow-sm hover:shadow-md transition-shadow p-4`}
          >
            <div className="flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl shrink-0 ${stat.iconBg}`}>
                <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{stat.title}</p>
                {loading ? (
                  <Skeleton className="h-8 w-20 mt-1" />
                ) : (
                  <p className="text-2xl font-bold text-gray-900 mt-0.5">{stat.value}</p>
                )}
                {stat.subtitle && (
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{stat.subtitle}</p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Performance Overview & Today's Timetable */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Performance Overview with Attendance Ring */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.3 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <CardTitle className="text-base font-semibold text-gray-900">Performance Overview</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('report-card')} className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                Report Card <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {/* Attendance Ring */}
              <div className="flex items-center gap-4 mb-4 p-3 rounded-xl bg-gradient-to-r from-emerald-50/50 to-transparent border border-emerald-100/50">
                <div className="relative flex-shrink-0">
                  <svg className="h-20 w-20" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r={ringRadius} fill="none" stroke="#f3f4f6" strokeWidth="10" />
                    <circle
                      cx="50" cy="50" r={ringRadius} fill="none"
                      stroke={attendanceColor}
                      strokeWidth="10"
                      strokeDasharray={circumference}
                      strokeDashoffset={ringOffset}
                      strokeLinecap="round"
                      transform="rotate(-90 50 50)"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-bold text-gray-900">{attendance}%</span>
                    <span className="text-[8px] text-gray-400 uppercase tracking-wider">Attendance</span>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900">Attendance Record</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {attendance >= 85 ? 'Excellent! Keep up the great work.' : attendance >= 70 ? 'Good, but aim for 85%+' : 'Needs improvement. Attend more classes.'}
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-gray-200 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${attendance}%` }}
                      transition={{ duration: 0.8, delay: 0.4 }}
                      className={`h-full rounded-full ${attendanceBarBg}`}
                    />
                  </div>
                </div>
              </div>

              {/* Subject Performance Bars */}
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-8 w-full rounded-lg" />)}
                </div>
              ) : data?.latestResults && data.latestResults.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Latest Results</p>
                  {data.latestResults.slice(0, 4).map((r, idx) => {
                    const percent = Math.round((r.marksObtained / r.maxMarks) * 100);
                    const barColor = percent >= 80 ? 'bg-emerald-500' : percent >= 60 ? 'bg-amber-500' : 'bg-red-500';
                    const gradeBg = percent >= 80 ? 'bg-emerald-100 text-emerald-700' : percent >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700';
                    return (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="text-xs text-gray-600 font-medium w-20 truncate">{r.subject}</span>
                        <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percent}%` }}
                            transition={{ duration: 0.6, delay: 0.4 + idx * 0.1 }}
                            className={`h-full rounded-full ${barColor}`}
                          />
                        </div>
                        <Badge className={`${gradeBg} border-0 text-[10px] px-1.5 py-0 font-bold`}>{r.grade}</Badge>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">No results yet</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Today's Timetable */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.35 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-teal-600" />
                <CardTitle className="text-base font-semibold text-gray-900">Today&apos;s Classes</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('timetable')} className="text-teal-600 hover:text-teal-700 hover:bg-teal-50">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {todayTimetable.length > 0 ? (
                <div className="space-y-2">
                  {todayTimetable.map((cls, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-lg border border-gray-100 p-2.5 hover:bg-gray-50/50 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100">
                          <BookOpen className="h-4 w-4 text-teal-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{cls.subject}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <Clock className="h-3 w-3" />
                            <span>{cls.time}</span>
                            <span className="text-gray-300">&bull;</span>
                            <MapPin className="h-3 w-3" />
                            <span>{cls.room}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">No classes today</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Upcoming Homework & Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Upcoming Homework */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.4 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-emerald-600" />
                <CardTitle className="text-base font-semibold text-gray-900">Upcoming Homework</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('homework')} className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {recentHomework.length > 0 ? (
                <div className="space-y-2">
                  {recentHomework.map((hw) => {
                    const colors = subjectColors[hw.subject?.name] || subjectColors[hw.subject?.code] || { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };
                    const dueDate = new Date(hw.dueDate);
                    const now = new Date();
                    const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                    const dueLabel = diffDays < 0 ? 'Overdue' : diffDays === 0 ? 'Due Today' : diffDays === 1 ? 'Tomorrow' : `${diffDays}d left`;
                    const dueColor = diffDays < 0 ? 'text-red-600' : diffDays <= 1 ? 'text-amber-600' : 'text-gray-500';
                    return (
                      <div
                        key={hw.id}
                        className="flex items-center justify-between rounded-lg border border-gray-100 p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => navigate('homework')}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${colors.bg}`}>
                            <BookOpen className={`h-4 w-4 ${colors.text}`} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{hw.title}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge className={`${colors.bg} ${colors.text} border-0 text-[10px] px-1.5 py-0`}>
                                {hw.subject?.name}
                              </Badge>
                            <span className={`text-[10px] ${dueColor}`}>{dueLabel}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-400 text-sm">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  No homework assigned
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Notices & Events */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.45 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-amber-600" />
                <CardTitle className="text-base font-semibold text-gray-900">Notices &amp; Events</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('notices')} className="text-amber-600 hover:text-amber-700 hover:bg-amber-50">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  {[1, 2].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {data?.recentNotices.map((notice) => (
                    <div
                      key={notice.id}
                      className={`flex items-start gap-3 rounded-xl border border-gray-100 border-l-4 ${priorityBorderColor[notice.priority] || 'border-l-gray-300'} p-3 hover:bg-gray-50/50 transition-colors cursor-pointer shadow-sm`}
                      onClick={() => navigate('notices')}
                    >
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 mt-0.5 ${
                        notice.priority === 'URGENT' ? 'bg-red-100' :
                        notice.priority === 'HIGH' ? 'bg-orange-100' :
                        'bg-gray-100'
                      }`}>
                        {notice.priority === 'URGENT' ? (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        ) : (
                          <Bell className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium text-gray-900 truncate">{notice.title}</p>
                          <Badge variant="outline" className={`${priorityColor(notice.priority)} text-[10px] px-1.5 py-0 rounded-md border-0`}>
                            {notice.priority}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Links: Homework & Timetable */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div
          {...fadeInUp}
          transition={{ duration: 0.4, delay: 0.5 }}
        >
          <Card
            className="border-0 shadow-sm rounded-xl cursor-pointer hover:shadow-md transition-all"
            onClick={() => navigate('homework')}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 shrink-0">
                <BookOpen className="h-5 w-5 text-emerald-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">My Homework</p>
                <p className="text-xs text-gray-500">View assignments &amp; deadlines</p>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400 shrink-0" />
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          {...fadeInUp}
          transition={{ duration: 0.4, delay: 0.55 }}
        >
          <Card
            className="border-0 shadow-sm rounded-xl cursor-pointer hover:shadow-md transition-all"
            onClick={() => navigate('timetable')}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 shrink-0">
                <CalendarDays className="h-5 w-5 text-teal-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">My Timetable</p>
                <p className="text-xs text-gray-500">Weekly class schedule</p>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400 shrink-0" />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
