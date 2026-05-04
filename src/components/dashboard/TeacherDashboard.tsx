'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { motion } from 'framer-motion';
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
} from 'lucide-react';

interface TeacherDashboardData {
  assignedClasses: Array<{ id: string; name: string; section: string; grade: number }>;
  todayAttendanceStatus: Array<{ classId: string; className: string; done: boolean }>;
  upcomingExams: Array<{ id: string; name: string; date: string; subject: string; className: string }>;
}

const statCardAccents: Array<{ color: string; gradient: string }> = [
  { color: 'border-l-emerald-500', gradient: 'from-emerald-500/5 to-transparent' },
  { color: 'border-l-teal-500', gradient: 'from-teal-500/5 to-transparent' },
  { color: 'border-l-amber-500', gradient: 'from-amber-500/5 to-transparent' },
  { color: 'border-l-rose-500', gradient: 'from-rose-500/5 to-transparent' },
];

const subjectColors: Record<string, { bg: string; text: string }> = {
  MATH: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  SCI: { bg: 'bg-teal-100', text: 'text-teal-700' },
  ENG: { bg: 'bg-amber-100', text: 'text-amber-700' },
  HIN: { bg: 'bg-rose-100', text: 'text-rose-700' },
  SST: { bg: 'bg-orange-100', text: 'text-orange-700' },
};

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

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
  const [todayTimetable, setTodayTimetable] = useState<Array<{ subject: string; time: string; room: string }>>([]);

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

    // Fetch homework count and recent items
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

    // Fetch today's timetable for first assigned class
    const dayMap: Record<number, string> = { 1: 'MON', 2: 'TUE', 3: 'WED', 4: 'THU', 5: 'FRI' };
    const todayDay = dayMap[new Date().getDay()];
    if (todayDay) {
      apiFetch<any[]>('/api/classes').then((classes) => {
        if (classes.length > 0) {
          apiFetch<any[]>(`/api/timetable?classId=${classes[0].id}&day=${todayDay}`).then((slots) => {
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

  const doneCount = data?.todayAttendanceStatus.filter((s) => s.done).length ?? 0;
  const totalCount = data?.todayAttendanceStatus.length ?? 0;

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const getSubjectColor = (code: string) => subjectColors[code] || { bg: 'bg-gray-100', text: 'text-gray-700' };

  return (
    <div className="space-y-6">
      {/* Header with today's date */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4 }}>
        <h1 className="text-xl font-bold text-gray-900">Teacher Dashboard</h1>
        <div className="flex items-center gap-1.5 mt-1">
          <Calendar className="h-3.5 w-3.5 text-emerald-600" />
          <p className="text-sm text-gray-500">{formattedDate}</p>
        </div>
      </motion.div>

      {/* Stat Cards with left border accent */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'My Classes',
            value: loading ? '...' : data?.assignedClasses.length ?? 0,
            icon: Users,
            iconColor: 'text-emerald-600',
            iconBg: 'bg-emerald-100',
          },
          {
            title: 'Attendance Done',
            value: loading ? '...' : `${doneCount}/${totalCount}`,
            subtitle: 'Today',
            icon: CheckCircle2,
            iconColor: 'text-teal-600',
            iconBg: 'bg-teal-100',
          },
          {
            title: 'Upcoming Exams',
            value: loading ? '...' : data?.upcomingExams.length ?? 0,
            icon: FileText,
            iconColor: 'text-amber-600',
            iconBg: 'bg-amber-100',
          },
          {
            title: 'My Homework',
            value: homeworkCount,
            icon: BookOpen,
            iconColor: 'text-rose-600',
            iconBg: 'bg-rose-100',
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
                {loading && idx < 3 ? (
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

      {/* Today's Attendance & My Timetable */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Attendance Status */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.35 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-emerald-600" />
                <CardTitle className="text-base font-semibold text-gray-900">Today&apos;s Attendance</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('attendance')} className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
                </div>
              ) : (
                <div className="space-y-2">
                  {data?.todayAttendanceStatus.map((s) => (
                    <div key={s.classId} className="flex items-center justify-between rounded-xl border border-gray-100 p-3 hover:bg-gray-50/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-lg shrink-0 ${s.done ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                          <ClipboardCheck className={`h-4 w-4 ${s.done ? 'text-emerald-600' : 'text-gray-400'}`} />
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-900">{s.className}</span>
                          <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">{s.done ? 'Completed' : 'Pending'}</p>
                        </div>
                      </div>
                      {s.done ? (
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 border-0 font-semibold">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Done
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white border-0 shadow-sm px-3"
                          onClick={() => {
                            useStore.getState().setSelectedClass(s.classId);
                            navigate('attendance');
                          }}
                        >
                          <Clock className="h-3 w-3 mr-1" /> Mark
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* My Timetable Quick View */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.4 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-teal-600" />
                <CardTitle className="text-base font-semibold text-gray-900">Today&apos;s Schedule</CardTitle>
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

      {/* Exam Schedule & Recent Homework */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Upcoming Exams */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.45 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-amber-600" />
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
                  {data.upcomingExams.map((exam) => (
                    <div
                      key={exam.id}
                      className="flex items-center justify-between rounded-lg border border-gray-100 p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => navigate('exams')}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                          <FileText className="h-4 w-4 text-amber-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{exam.name} — {exam.subject}</p>
                          <p className="text-xs text-gray-500">{exam.className} &bull; {new Date(exam.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-6">No upcoming exams</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Homework */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.5 }}>
          <Card className="border-0 shadow-sm rounded-xl h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-rose-600" />
                <CardTitle className="text-base font-semibold text-gray-900">Recent Homework</CardTitle>
              </div>
              <Badge className="bg-rose-100 text-rose-700 border-rose-200 border-0 font-bold">{homeworkCount}</Badge>
            </CardHeader>
            <CardContent>
              {recentHomework.length > 0 ? (
                <div className="space-y-2">
                  {recentHomework.map((hw) => {
                    const colors = getSubjectColor(hw.subject?.code || '');
                    return (
                      <div
                        key={hw.id}
                        className="flex items-center justify-between rounded-lg border border-gray-100 p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => navigate('homework')}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${colors.bg}`}>
                            <BookOpen className={`h-4 w-4 ${colors.text}`} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 truncate max-w-[180px]">{hw.title}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <span className={colors.text}>{hw.subject?.name}</span>
                              <span className="text-gray-300">&bull;</span>
                              <span>Due {new Date(hw.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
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
      </div>
    </div>
  );
}
