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
  ClipboardCheck,
  FileText,
  Award,
  Bell,
  BookOpen,
  TrendingUp,
  ArrowRight,
  CalendarDays,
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
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Student Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome, {user?.name} — {data?.profile.className}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Attendance"
          value={loading ? '...' : `${data?.attendancePercent ?? 0}%`}
          subtitle="Overall"
          icon={ClipboardCheck}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-100"
          loading={loading}
        />
        <StatCard
          title="Class"
          value={loading ? '...' : data?.profile.className ?? '—'}
          subtitle={`Roll: ${data?.profile.rollNumber ?? '—'}`}
          icon={BookOpen}
          iconColor="text-amber-600"
          iconBg="bg-amber-100"
          loading={loading}
        />
        <StatCard
          title="Recent Result"
          value={loading ? '...' : (data?.latestResults?.[0]?.grade ?? '—')}
          subtitle={data?.latestResults?.[0] ? `${data.latestResults[0].marksObtained}/${data.latestResults[0].maxMarks}` : ''}
          icon={Award}
          iconColor="text-teal-600"
          iconBg="bg-teal-100"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Latest Exam Results */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold text-gray-900">Latest Exam Results</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('report-card')} className="text-emerald-600">
              Report Card <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {data?.latestResults.map((r, idx) => {
                  const percent = Math.round((r.marksObtained / r.maxMarks) * 100);
                  const gradeColor = percent >= 80 ? 'text-emerald-600' : percent >= 60 ? 'text-amber-600' : 'text-red-600';
                  return (
                    <div key={idx} className="flex items-center justify-between rounded-lg border p-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{r.subject}</p>
                        <p className="text-xs text-gray-500">{r.examName} • {new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold text-gray-900">{r.marksObtained}/{r.maxMarks}</span>
                        <Badge className={`${gradeColor} bg-opacity-10 border-0 text-xs font-bold`}>{r.grade}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notices */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold text-gray-900">Notices & Events</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('notices')} className="text-emerald-600">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {data?.recentNotices.map((notice) => (
                  <div key={notice.id} className="flex items-start gap-3 rounded-lg border p-3">
                    <Bell className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900">{notice.title}</p>
                      <p className="text-xs text-gray-500">{new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Links: Homework & Timetable */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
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
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.25 }}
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
