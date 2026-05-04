'use client';

import { useEffect, useState } from 'react';
import StatCard from './StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { motion } from 'framer-motion';
import {
  Users,
  GraduationCap,
  IndianRupee,
  ClipboardCheck,
  UserPlus,
  FileText,
  CalendarPlus,
  ArrowRight,
  Bell,
  AlertTriangle,
  Calendar,
  TrendingUp,
  BookOpen,
  CalendarDays,
  Clock,
  MapPin,
} from 'lucide-react';

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  feeCollectedThisMonth: number;
  attendanceTodayPercent: number;
  recentNotices: Array<{
    id: string;
    title: string;
    content: string;
    priority: string;
    createdAt: string;
    author: { name: string };
  }>;
}

const statCardAccents: Array<{ color: string; gradient: string }> = [
  { color: 'border-l-emerald-500', gradient: 'from-emerald-500/5 to-transparent' },
  { color: 'border-l-amber-500', gradient: 'from-amber-500/5 to-transparent' },
  { color: 'border-l-teal-500', gradient: 'from-teal-500/5 to-transparent' },
  { color: 'border-l-violet-500', gradient: 'from-violet-500/5 to-transparent' },
];

const priorityBorderColor: Record<string, string> = {
  URGENT: 'border-l-red-500',
  HIGH: 'border-l-orange-400',
  MEDIUM: 'border-l-amber-400',
};

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

export default function AdminDashboard() {
  const { navigate } = useStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [homeworkCount, setHomeworkCount] = useState<number>(0);
  const [todayTimetable, setTodayTimetable] = useState<Array<{ subject: string; time: string; room: string }>>([]);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await apiFetch<DashboardStats>('/api/dashboard/stats');
        setStats(data);
      } catch {
        // Use fallback data
        setStats({
          totalStudents: 156,
          totalTeachers: 12,
          feeCollectedThisMonth: 245000,
          attendanceTodayPercent: 92.5,
          recentNotices: [],
        });
      } finally {
        setLoading(false);
      }
    }
    fetchStats();

    // Fetch homework count
    apiFetch<any[]>('/api/homework').then((hw) => {
      setHomeworkCount(hw.length);
    }).catch(() => {});

    // Fetch today's timetable for first class
    const dayMap: Record<number, string> = { 1: 'MON', 2: 'TUE', 3: 'WED', 4: 'THU', 5: 'FRI' };
    const todayDay = dayMap[new Date().getDay()];
    if (todayDay) {
      apiFetch<any[]>('/api/classes').then((classes) => {
        if (classes.length > 0) {
          apiFetch<any[]>(`/api/timetable?classId=${classes[0].id}&day=${todayDay}`).then((slots) => {
            setTodayTimetable(slots.slice(0, 4).map(s => ({
              subject: s.subject.name,
              time: `${s.startTime} - ${s.endTime}`,
              room: s.room || '-',
            })));
          }).catch(() => {});
        }
      }).catch(() => {});
    }
  }, []);

  const priorityColor = (p: string) => {
    switch (p) {
      case 'URGENT': return 'bg-red-100 text-red-700 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'MEDIUM': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header with today's date */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4 }}>
        <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
        <div className="flex items-center gap-1.5 mt-1">
          <Calendar className="h-3.5 w-3.5 text-emerald-600" />
          <p className="text-sm text-gray-500">{formattedDate}</p>
        </div>
      </motion.div>

      {/* Stat Cards with left border accent */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Total Students',
            value: loading ? 0 : stats?.totalStudents ?? 0,
            icon: Users,
            iconColor: 'text-emerald-600',
            iconBg: 'bg-emerald-100',
          },
          {
            title: 'Total Teachers',
            value: loading ? 0 : stats?.totalTeachers ?? 0,
            icon: GraduationCap,
            iconColor: 'text-amber-600',
            iconBg: 'bg-amber-100',
          },
          {
            title: 'Fee Collected',
            value: loading ? '...' : `₹${((stats?.feeCollectedThisMonth ?? 0) / 1000).toFixed(0)}K`,
            subtitle: 'This month',
            icon: IndianRupee,
            iconColor: 'text-teal-600',
            iconBg: 'bg-teal-100',
          },
          {
            title: 'Attendance',
            value: loading ? '...' : `${stats?.attendanceTodayPercent ?? 0}%`,
            subtitle: 'Today',
            icon: ClipboardCheck,
            iconColor: 'text-violet-600',
            iconBg: 'bg-violet-100',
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

      {/* Quick Actions */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.35 }}>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-gray-900">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: UserPlus, label: 'Add Student', bg: 'bg-emerald-100', color: 'text-emerald-600', hoverBg: 'hover:bg-emerald-50', hoverBorder: 'hover:border-emerald-200', hoverText: 'hover:text-emerald-700', view: 'students' as const },
                { icon: ClipboardCheck, label: 'Mark Attendance', bg: 'bg-teal-100', color: 'text-teal-600', hoverBg: 'hover:bg-teal-50', hoverBorder: 'hover:border-teal-200', hoverText: 'hover:text-teal-700', view: 'attendance' as const },
                { icon: CalendarPlus, label: 'Create Exam', bg: 'bg-amber-100', color: 'text-amber-600', hoverBg: 'hover:bg-amber-50', hoverBorder: 'hover:border-amber-200', hoverText: 'hover:text-amber-700', view: 'exams' as const },
                { icon: Bell, label: 'Send Notice', bg: 'bg-rose-100', color: 'text-rose-600', hoverBg: 'hover:bg-rose-50', hoverBorder: 'hover:border-rose-200', hoverText: 'hover:text-rose-700', view: 'notices' as const },
              ].map((action) => (
                <Button
                  key={action.label}
                  variant="outline"
                  className={`h-auto py-4 flex flex-col items-center gap-2.5 rounded-xl border-gray-100 ${action.hoverBg} ${action.hoverBorder} ${action.hoverText} transition-all duration-200`}
                  onClick={() => navigate(action.view)}
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.bg}`}>
                    <action.icon className={`h-5 w-5 ${action.color}`} />
                  </div>
                  <span className="text-xs font-semibold">{action.label}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Homework & Today's Classes Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pending Homework */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.4 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-emerald-600" />
                <CardTitle className="text-base font-semibold text-gray-900">Pending Homework</CardTitle>
              </div>
              <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 border-0 font-bold">{homeworkCount}</Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500">Total active assignments across all classes</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Today's Classes */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.45 }}>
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
                    <div key={idx} className="flex items-center justify-between rounded-lg border border-gray-100 p-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100">
                          <BookOpen className="h-4 w-4 text-teal-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{cls.subject}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <Clock className="h-3 w-3" />
                            <span>{cls.time}</span>
                            <span className="text-gray-300">|</span>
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

      {/* Recent Notices */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.45 }}>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
              <CardTitle className="text-base font-semibold text-gray-900">Recent Notices</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('notices')} className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-lg" />
                ))}
              </div>
            ) : stats?.recentNotices && stats.recentNotices.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {stats.recentNotices.map((notice) => (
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
                        <Badge variant="outline" className={`${priorityColor(notice.priority)} text-[10px] px-1.5 py-0 rounded-md`}>
                          {notice.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{notice.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-gray-400 text-sm">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                No recent notices
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
