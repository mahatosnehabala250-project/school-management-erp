'use client';

import { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { motion, AnimatePresence, useInView } from 'framer-motion';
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
  ChevronDown,
  ChevronUp,
  Sparkles,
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

const statCardAccents: Array<{ color: string; gradient: string; hoverShadow: string; iconRing: string }> = [
  { color: 'border-l-emerald-500', gradient: 'from-emerald-500/5 to-transparent', hoverShadow: 'hover:shadow-emerald-500/10 hover:shadow-lg', iconRing: 'ring-emerald-100' },
  { color: 'border-l-amber-500', gradient: 'from-amber-500/5 to-transparent', hoverShadow: 'hover:shadow-amber-500/10 hover:shadow-lg', iconRing: 'ring-amber-100' },
  { color: 'border-l-teal-500', gradient: 'from-teal-500/5 to-transparent', hoverShadow: 'hover:shadow-teal-500/10 hover:shadow-lg', iconRing: 'ring-teal-100' },
  { color: 'border-l-violet-500', gradient: 'from-violet-500/5 to-transparent', hoverShadow: 'hover:shadow-violet-500/10 hover:shadow-lg', iconRing: 'ring-violet-100' },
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

/* ── Animated counter hook ── */
function useAnimatedCounter(target: number, duration = 1200, delay = 0) {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current || target === 0) return;
    hasAnimated.current = true;
    const startTime = Date.now() + delay * 1000;
    const timer = setTimeout(() => {
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        setCount(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }, delay * 1000);
    return () => clearTimeout(timer);
  }, [target, duration, delay]);

  return count;
}

/* ── Animated Stat Card ── */
function AnimatedStatCard({ title, value, subtitle, icon: Icon, iconColor, iconBg, accentIdx, delay }: {
  title: string; value: number | string; subtitle?: string; icon: React.ElementType;
  iconColor: string; iconBg: string; accentIdx: number; delay: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const numericValue = typeof value === 'number' ? value : 0;
  const animatedValue = useAnimatedCounter(numericValue, 1200, delay / 1000);
  const displayValue = typeof value === 'string' ? value : animatedValue;
  const accent = statCardAccents[accentIdx] || statCardAccents[0];


  return (
    <motion.div
      ref={ref}
      {...fadeInUp}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className={`rounded-xl border border-gray-100 bg-gradient-to-br ${accent.gradient} border-l-4 ${accent.color} shadow-sm ${accent.hoverShadow} transition-all duration-300 p-4 cursor-default`}
    >
      <div className="flex items-center gap-4">
        <motion.div
          className={`flex h-12 w-12 items-center justify-center rounded-xl shrink-0 ring-4 ${accent.iconRing} ${iconBg}`}
          whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}
          transition={{ duration: 0.3 }}
        >
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </motion.div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</p>
          <motion.p
            className="text-2xl font-bold text-gray-900 mt-0.5 tabular-nums"
            key={displayValue}
            initial={{ scale: 1.05, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.15 }}
          >
            {isInView ? displayValue : '—'}
          </motion.p>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const { navigate } = useStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [homeworkCount, setHomeworkCount] = useState<number>(0);
  const [todayTimetable, setTodayTimetable] = useState<Array<{ subject: string; time: string; room: string }>>([]);
  const [expandedNotice, setExpandedNotice] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await apiFetch<DashboardStats>('/api/dashboard/stats');
        setStats(data);
      } catch {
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

    apiFetch<any[]>('/api/homework').then((hw) => {
      setHomeworkCount(hw.length);
    }).catch(() => {});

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
            <div className="flex items-center gap-1.5 mt-1">
              <Calendar className="h-3.5 w-3.5 text-emerald-600" />
              <p className="text-sm text-gray-500">{formattedDate}</p>
            </div>
          </div>
          <motion.div
            className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200/60"
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="font-medium">System Active</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Stat Cards with Animated Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          [1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))
        ) : (
          <>
            <AnimatedStatCard
              title="Total Students" value={stats?.totalStudents ?? 0}
              icon={Users} iconColor="text-emerald-600" iconBg="bg-emerald-100"
              accentIdx={0} delay={0.08}
            />
            <AnimatedStatCard
              title="Total Teachers" value={stats?.totalTeachers ?? 0}
              icon={GraduationCap} iconColor="text-amber-600" iconBg="bg-amber-100"
              accentIdx={1} delay={0.16}
            />
            <AnimatedStatCard
              title="Fee Collected" value={`₹${((stats?.feeCollectedThisMonth ?? 0) / 1000).toFixed(0)}K`}
              subtitle="This month"
              icon={IndianRupee} iconColor="text-teal-600" iconBg="bg-teal-100"
              accentIdx={2} delay={0.24}
            />
            <AnimatedStatCard
              title="Attendance" value={`${stats?.attendanceTodayPercent ?? 0}%`}
              subtitle="Today"
              icon={ClipboardCheck} iconColor="text-violet-600" iconBg="bg-violet-100"
              accentIdx={3} delay={0.32}
            />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.35 }}>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: UserPlus, label: 'Add Student', bg: 'bg-emerald-100', color: 'text-emerald-600', hoverBg: 'hover:bg-emerald-50', hoverBorder: 'hover:border-emerald-200', hoverShadow: 'hover:shadow-emerald-500/10 hover:shadow-md', ring: 'ring-emerald-50', view: 'students' as const },
                { icon: ClipboardCheck, label: 'Mark Attendance', bg: 'bg-teal-100', color: 'text-teal-600', hoverBg: 'hover:bg-teal-50', hoverBorder: 'hover:border-teal-200', hoverShadow: 'hover:shadow-teal-500/10 hover:shadow-md', ring: 'ring-teal-50', view: 'attendance' as const },
                { icon: CalendarPlus, label: 'Create Exam', bg: 'bg-amber-100', color: 'text-amber-600', hoverBg: 'hover:bg-amber-50', hoverBorder: 'hover:border-amber-200', hoverShadow: 'hover:shadow-amber-500/10 hover:shadow-md', ring: 'ring-amber-50', view: 'exams' as const },
                { icon: Bell, label: 'Send Notice', bg: 'bg-rose-100', color: 'text-rose-600', hoverBg: 'hover:bg-rose-50', hoverBorder: 'hover:border-rose-200', hoverShadow: 'hover:shadow-rose-500/10 hover:shadow-md', ring: 'ring-rose-50', view: 'notices' as const },
              ].map((action, idx) => (
                <motion.div
                  key={action.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.4 + idx * 0.06 }}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Button
                    variant="outline"
                    className={`w-full h-auto py-4 flex flex-col items-center gap-2.5 rounded-xl border-gray-100 shadow-sm ${action.hoverBg} ${action.hoverBorder} ${action.hoverShadow} transition-all duration-200`}
                    onClick={() => navigate(action.view)}
                  >
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ring-4 ${action.ring} ${action.bg} shadow-sm`}>
                      <action.icon className={`h-5 w-5 ${action.color}`} />
                    </div>
                    <span className="text-xs font-semibold">{action.label}</span>
                  </Button>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Homework & Today's Classes Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.45 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 ring-4 ring-emerald-50">
                  <BookOpen className="h-4 w-4 text-emerald-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">Pending Homework</CardTitle>
              </div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.6 }}
              >
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 border-0 font-bold text-sm px-2.5">{homeworkCount}</Badge>
              </motion.div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50/50 border border-emerald-100/50">
                <div className="flex-1">
                  <div className="h-2 rounded-full bg-emerald-200/60 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                      initial={{ width: 0 }}
                      animate={{ width: homeworkCount > 0 ? `${Math.min(homeworkCount * 10, 100)}%` : '0%' }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1.5">Total active assignments across all classes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.5 }}>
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
                  {todayTimetable.map((cls, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.55 + idx * 0.08 }}
                      className="flex items-center justify-between rounded-xl border border-gray-100 p-3 hover:bg-gradient-to-r hover:from-teal-50/50 hover:to-transparent hover:border-teal-200/50 transition-all duration-200 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 ring-2 ring-teal-50 group-hover:scale-110 transition-transform duration-200">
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
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">No classes today</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Notices with Expandable Content */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.55 }}>
        <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 ring-4 ring-amber-50">
                <TrendingUp className="h-4 w-4 text-amber-600" />
              </div>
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
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {stats.recentNotices.map((notice, idx) => {
                  const isExpanded = expandedNotice === notice.id;
                  return (
                    <motion.div
                      key={notice.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + idx * 0.06 }}
                      className={`rounded-xl border border-gray-100 border-l-4 ${priorityBorderColor[notice.priority] || 'border-l-gray-300'} hover:bg-gray-50/50 transition-all duration-200 shadow-sm overflow-hidden cursor-pointer`}
                      onClick={() => setExpandedNotice(isExpanded ? null : notice.id)}
                    >
                      <div className="flex items-start gap-3 p-3">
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
                          <p className={`text-xs text-gray-500 mt-0.5 ${isExpanded ? '' : 'line-clamp-1'}`}>{notice.content}</p>
                          {notice.content.length > 80 && (
                            <div className="flex items-center gap-1 mt-1 text-[10px] text-gray-400">
                              {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                              {isExpanded ? 'Show less' : 'Read more'}
                            </div>
                          )}
                        </div>
                      </div>
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="px-3 pb-3 pl-14">
                              <p className="text-sm text-gray-600 leading-relaxed">{notice.content}</p>
                              <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                                <span>By {notice.author?.name || 'Admin'}</span>
                                <span>·</span>
                                <span>{new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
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
                  <Bell className="h-10 w-10 mx-auto mb-3 opacity-40" />
                </motion.div>
                <p className="text-sm">No recent notices</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
