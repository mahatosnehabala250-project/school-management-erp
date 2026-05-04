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
  Sparkles,
  BarChart3,
  CheckCircle2,
  AlertCircle,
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

const statCardAccents: Array<{ color: string; gradient: string; hoverShadow: string; iconRing: string }> = [
  { color: 'border-l-emerald-500', gradient: 'from-emerald-500/5 to-transparent', hoverShadow: 'hover:shadow-emerald-500/10 hover:shadow-lg', iconRing: 'ring-emerald-50' },
  { color: 'border-l-amber-500', gradient: 'from-amber-500/5 to-transparent', hoverShadow: 'hover:shadow-amber-500/10 hover:shadow-lg', iconRing: 'ring-amber-50' },
  { color: 'border-l-teal-500', gradient: 'from-teal-500/5 to-transparent', hoverShadow: 'hover:shadow-teal-500/10 hover:shadow-lg', iconRing: 'ring-teal-50' },
];

const subjectColors: Record<string, { bg: string; text: string; border: string; ring: string; icon: string }> = {
  MATH: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-50', icon: '🧮' },
  SCI: { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200', ring: 'ring-teal-50', icon: '🔬' },
  ENG: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', ring: 'ring-amber-50', icon: '📖' },
  HIN: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200', ring: 'ring-rose-50', icon: '📝' },
  SST: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', ring: 'ring-orange-50', icon: '🌍' },
  Mathematics: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-50', icon: '🧮' },
  Science: { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200', ring: 'ring-teal-50', icon: '🔬' },
  English: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', ring: 'ring-amber-50', icon: '📖' },
  Hindi: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200', ring: 'ring-rose-50', icon: '📝' },
  'Social Studies': { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', ring: 'ring-orange-50', icon: '🌍' },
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

/* ── Grade color-coding system ── */
const gradeColors: Record<string, { bg: string; text: string; border: string; ring: string; glow: string }> = {
  'A+': { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-100', glow: 'shadow-emerald-200/50' },
  'A':  { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-100', glow: 'shadow-emerald-200/50' },
  'B+': { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200', ring: 'ring-teal-100', glow: 'shadow-teal-200/50' },
  'B':  { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200', ring: 'ring-teal-100', glow: 'shadow-teal-200/50' },
  'C':  { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', ring: 'ring-amber-100', glow: 'shadow-amber-200/50' },
  'D':  { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', ring: 'ring-red-100', glow: 'shadow-red-200/50' },
  'F':  { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', ring: 'ring-red-100', glow: 'shadow-red-200/50' },
};

function getGradeInfo(grade: string) {
  return gradeColors[grade] || gradeColors['C'];
}

function getGradeBarColor(grade: string) {
  if (grade.startsWith('A')) return 'bg-gradient-to-r from-emerald-400 to-emerald-500';
  if (grade.startsWith('B')) return 'bg-gradient-to-r from-teal-400 to-teal-500';
  if (grade === 'C') return 'bg-gradient-to-r from-amber-400 to-amber-500';
  return 'bg-gradient-to-r from-red-400 to-red-500';
}

/* ── Performance sparkline ── */
function PerformanceSparkline({ results }: { results: Array<{ marksObtained: number; maxMarks: number }> }) {
  const points = results.slice(0, 6).map(r => Math.round((r.marksObtained / r.maxMarks) * 100));

  const getPath = () => {
    if (points.length === 0) return '';
    const step = 100 / (points.length - 1 || 1);
    return points.map((p, i) => `${i * step},${30 - (p / 100) * 25}`).join(' ');
  };

  return (
    <svg viewBox="0 0 100 30" className="w-full h-10">
      <defs>
        <linearGradient id="sparkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
      </defs>
      {points.length > 1 && (
        <>
          <motion.path
            d={`M0,${30 - (points[0] / 100) * 25} ${getPath().split(' ').map(p => `L${p}`).join(' ')} L100,30 Z`}
            fill="url(#sparkGrad)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          />
          <motion.polyline
            points={getPath()}
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          />
          {/* End dot */}
          <motion.circle
            cx={(points.length - 1) * (100 / (points.length - 1 || 1))}
            cy={30 - (points[points.length - 1] / 100) * 25}
            r="3"
            fill="#10b981"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.1, type: 'spring' }}
          />
        </>
      )}
    </svg>
  );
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

    apiFetch<any[]>('/api/homework').then((hw) => {
      setRecentHomework(hw.slice(0, 4).map((h: any) => ({
        id: h.id,
        title: h.title,
        dueDate: h.dueDate,
        subject: h.subject || { name: '—', code: '' },
      })));
    }).catch(() => {});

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

  // Calculate overall performance
  const avgPercent = data?.latestResults && data.latestResults.length > 0
    ? Math.round(data.latestResults.reduce((acc, r) => acc + (r.marksObtained / r.maxMarks) * 100, 0) / data.latestResults.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Student Dashboard</h1>
            <div className="flex items-center gap-1.5 mt-1">
              <Calendar className="h-3.5 w-3.5 text-emerald-600" />
              <p className="text-sm text-gray-500">{formattedDate} &bull; Welcome, {user?.name}</p>
            </div>
          </div>
          {avgPercent > 0 && (
            <motion.div
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${
                avgPercent >= 80 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : avgPercent >= 60 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200'
              }`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.3 }}
            >
              {avgPercent >= 80 ? <Sparkles className="h-3.5 w-3.5" /> : avgPercent >= 60 ? <BarChart3 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
              Avg: {avgPercent}%
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { title: 'Attendance', value: loading ? '...' : `${attendance}%`, subtitle: 'Overall', icon: ClipboardCheck, iconColor: 'text-emerald-600', iconBg: 'bg-emerald-100' },
          { title: 'Class', value: loading ? '...' : data?.profile.className ?? '—', subtitle: `Roll: ${data?.profile.rollNumber ?? '—'}`, icon: BookOpen, iconColor: 'text-amber-600', iconBg: 'bg-amber-100' },
          { title: 'Recent Result', value: loading ? '...' : (data?.latestResults?.[0]?.grade ?? '—'), subtitle: data?.latestResults?.[0] ? `${data.latestResults[0].marksObtained}/${data.latestResults[0].maxMarks}` : '', icon: Award, iconColor: 'text-teal-600', iconBg: 'bg-teal-100' },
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
                {loading ? (
                  <Skeleton className="h-8 w-20 mt-1" />
                ) : (
                  <motion.p
                    className="text-2xl font-bold text-gray-900 mt-0.5"
                    key={stat.value}
                    initial={{ scale: 1.05, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.15 }}
                  >
                    {stat.title === 'Recent Result' ? (
                      <span className={`inline-flex items-center justify-center ${getGradeInfo(String(stat.value)).bg} ${getGradeInfo(String(stat.value)).text} rounded-lg px-2.5 py-0.5 text-xl font-extrabold`}>
                        {stat.value}
                      </span>
                    ) : stat.value}
                  </motion.p>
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
        {/* Performance Overview with Attendance Ring + Sparkline */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.3 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 ring-4 ring-emerald-50">
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">Performance Overview</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('report-card')} className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                Report Card <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {/* Attendance Ring + Sparkline */}
              <div className="flex items-center gap-4 mb-4 p-3 rounded-xl bg-gradient-to-r from-emerald-50/50 to-transparent border border-emerald-100/50">
                <div className="relative flex-shrink-0">
                  <svg className="h-20 w-20" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r={ringRadius} fill="none" stroke="#f3f4f6" strokeWidth="10" />
                    <motion.circle
                      cx="50" cy="50" r={ringRadius} fill="none"
                      stroke={attendanceColor}
                      strokeWidth="10"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset: ringOffset }}
                      transition={{ duration: 1, delay: 0.4 }}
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

              {/* Performance Sparkline */}
              {!loading && data?.latestResults && data.latestResults.length > 1 && (
                <div className="mb-4 p-3 rounded-xl bg-gray-50/80 border border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-xs font-semibold text-gray-700">Performance Trend</span>
                  </div>
                  <PerformanceSparkline results={data.latestResults} />
                </div>
              )}

              {/* Subject Performance Bars with Grade Color-Coding */}
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}
                </div>
              ) : data?.latestResults && data.latestResults.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Latest Results</p>
                  {data.latestResults.slice(0, 4).map((r, idx) => {
                    const percent = Math.round((r.marksObtained / r.maxMarks) * 100);
                    const gradeInfo = getGradeInfo(r.grade);
                    const barColor = getGradeBarColor(r.grade);
                    const sColor = subjectColors[r.subject] || subjectColors['Mathematics'];
                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + idx * 0.1 }}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50/50 transition-colors"
                      >
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ring-2 ${sColor.ring} ${sColor.bg} shrink-0 text-sm`}>
                          {sColor.icon}
                        </div>
                        <span className="text-xs text-gray-600 font-medium w-24 truncate">{r.subject}</span>
                        <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percent}%` }}
                            transition={{ duration: 0.6, delay: 0.5 + idx * 0.1 }}
                            className={`h-full rounded-full ${barColor}`}
                          />
                        </div>
                        <motion.span
                          className={`text-xs font-bold px-2 py-0.5 rounded-md ${gradeInfo.bg} ${gradeInfo.text} ring-1 ${gradeInfo.ring}`}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.7 + idx * 0.1, type: 'spring' }}
                        >
                          {r.grade}
                        </motion.span>
                        <span className="text-[10px] text-gray-400 w-10 text-right tabular-nums">{r.marksObtained}/{r.maxMarks}</span>
                      </motion.div>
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
          <Card className="border-0 shadow-sm rounded-xl h-full hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 ring-4 ring-teal-50">
                  <CalendarDays className="h-4 w-4 text-teal-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">Today&apos;s Classes</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('timetable')} className="text-teal-600 hover:text-teal-700 hover:bg-teal-50">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {todayTimetable.length > 0 ? (
                <div className="space-y-2">
                  {todayTimetable.map((cls, idx) => {
                    const sColor = subjectColors[cls.subject] || subjectColors['Mathematics'];
                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + idx * 0.08 }}
                        className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 hover:bg-gray-50/50 transition-all duration-200 group"
                      >
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ring-2 ${sColor.ring} ${sColor.bg} group-hover:scale-110 transition-transform duration-200 text-sm`}>
                          {sColor.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{cls.subject}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <Clock className="h-3 w-3" />
                            <span>{cls.time}</span>
                            <span className="text-gray-300">&bull;</span>
                            <MapPin className="h-3 w-3" />
                            <span>{cls.room}</span>
                          </div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-50 text-teal-600 font-medium border border-teal-100">
                          P{idx + 1}
                        </span>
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

      {/* Upcoming Homework & Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Upcoming Homework with Subject Icons */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.4 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 ring-4 ring-emerald-50">
                  <BookOpen className="h-4 w-4 text-emerald-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">Upcoming Homework</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('homework')} className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {recentHomework.length > 0 ? (
                <div className="space-y-2">
                  {recentHomework.map((hw, idx) => {
                    const colors = subjectColors[hw.subject?.name] || subjectColors[hw.subject?.code] || subjectColors['Mathematics'];
                    const dueDate = new Date(hw.dueDate);
                    const now = new Date();
                    const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                    const dueLabel = diffDays < 0 ? 'Overdue' : diffDays === 0 ? 'Due Today' : diffDays === 1 ? 'Tomorrow' : `${diffDays}d left`;
                    const dueColor = diffDays < 0 ? 'text-red-600 bg-red-50 border-red-100' : diffDays <= 1 ? 'text-amber-600 bg-amber-50 border-amber-100' : 'text-gray-500 bg-gray-50 border-gray-100';
                    return (
                      <motion.div
                        key={hw.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + idx * 0.08 }}
                        whileHover={{ x: 4 }}
                        className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 hover:bg-gray-50 cursor-pointer transition-all duration-200"
                        onClick={() => navigate('homework')}
                      >
                        <motion.div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ring-2 ${colors.ring} ${colors.bg} shrink-0 text-sm`}
                          whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
                          transition={{ duration: 0.3 }}
                        >
                          {colors.icon}
                        </motion.div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">{hw.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge className={`${colors.bg} ${colors.text} border-0 text-[10px] px-1.5 py-0`}>
                              {hw.subject?.name}
                            </Badge>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${dueColor}`}>{dueLabel}</span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                    <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-40" />
                  </motion.div>
                  <p className="text-sm">No homework assigned</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Notices */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.45 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 ring-4 ring-amber-50">
                  <Bell className="h-4 w-4 text-amber-600" />
                </div>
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
                  {data?.recentNotices.map((notice, idx) => (
                    <motion.div
                      key={notice.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.55 + idx * 0.08 }}
                      className={`flex items-start gap-3 rounded-xl border border-gray-100 border-l-4 ${priorityBorderColor[notice.priority] || 'border-l-gray-300'} p-3 hover:bg-gray-50/50 transition-colors cursor-pointer shadow-sm`}
                      onClick={() => navigate('notices')}
                    >
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 mt-0.5 ${
                        notice.priority === 'URGENT' ? 'bg-red-100 ring-2 ring-red-50' :
                        notice.priority === 'HIGH' ? 'bg-orange-100 ring-2 ring-orange-50' :
                        'bg-gray-100 ring-2 ring-gray-50'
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
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { icon: BookOpen, label: 'My Homework', desc: 'View assignments & deadlines', bg: 'bg-emerald-100', color: 'text-emerald-600', ring: 'ring-emerald-50', view: 'homework' as const },
          { icon: CalendarDays, label: 'My Timetable', desc: 'Weekly class schedule', bg: 'bg-teal-100', color: 'text-teal-600', ring: 'ring-teal-50', view: 'timetable' as const },
        ].map((link, idx) => (
          <motion.div
            key={link.label}
            {...fadeInUp}
            transition={{ duration: 0.4, delay: 0.5 + idx * 0.05 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Card
              className="border-0 shadow-sm rounded-xl cursor-pointer hover:shadow-md transition-all duration-300"
              onClick={() => navigate(link.view)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ring-4 ${link.ring} ${link.bg} shadow-sm shrink-0`}>
                  <link.icon className={`h-5 w-5 ${link.color}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900">{link.label}</p>
                  <p className="text-xs text-gray-500">{link.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400 shrink-0" />
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
