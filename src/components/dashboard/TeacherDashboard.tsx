'use client';

import { useEffect, useState } from 'react';
import StatCard from './StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import {
  ClipboardCheck,
  Users,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  BookOpen,
} from 'lucide-react';

interface TeacherDashboardData {
  assignedClasses: Array<{ id: string; name: string; section: string; grade: number }>;
  todayAttendanceStatus: Array<{ classId: string; className: string; done: boolean }>;
  upcomingExams: Array<{ id: string; name: string; date: string; subject: string; className: string }>;
}

export default function TeacherDashboard() {
  const { navigate, user } = useStore();
  const [data, setData] = useState<TeacherDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [homeworkCount, setHomeworkCount] = useState<number>(0);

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

    // Fetch homework count for teacher's classes
    apiFetch<any[]>('/api/homework').then((hw) => {
      setHomeworkCount(hw.length);
    }).catch(() => {});
  }, []);

  const doneCount = data?.todayAttendanceStatus.filter((s) => s.done).length ?? 0;
  const totalCount = data?.todayAttendanceStatus.length ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Teacher Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome, {user?.name}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="My Classes"
          value={loading ? '...' : data?.assignedClasses.length ?? 0}
          icon={Users}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-100"
          loading={loading}
        />
        <StatCard
          title="Attendance Done"
          value={loading ? '...' : `${doneCount}/${totalCount}`}
          subtitle="Today"
          icon={CheckCircle2}
          iconColor="text-teal-600"
          iconBg="bg-teal-100"
          loading={loading}
        />
        <StatCard
          title="Upcoming Exams"
          value={loading ? '...' : data?.upcomingExams.length ?? 0}
          icon={FileText}
          iconColor="text-amber-600"
          iconBg="bg-amber-100"
          loading={loading}
        />
        <StatCard
          title="My Homework"
          value={homeworkCount}
          icon={BookOpen}
          iconColor="text-rose-600"
          iconBg="bg-rose-100"
          loading={false}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Attendance Status */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold text-gray-900">Today&apos;s Attendance</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('attendance')} className="text-emerald-600">
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
              </div>
            ) : (
              <div className="space-y-2">
                {data?.todayAttendanceStatus.map((s) => (
                  <div key={s.classId} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-3">
                      <ClipboardCheck className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-900">{s.className}</span>
                    </div>
                    {s.done ? (
                      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 border-0">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Done
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-7 text-emerald-600 border-emerald-200 hover:bg-emerald-50"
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

        {/* Upcoming Exams */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold text-gray-900">Exam Schedule</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('exams')} className="text-emerald-600">
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
              </div>
            ) : data?.upcomingExams && data.upcomingExams.length > 0 ? (
              <div className="space-y-2">
                {data.upcomingExams.map((exam) => (
                  <div
                    key={exam.id}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => navigate('exams')}
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">{exam.name} — {exam.subject}</p>
                      <p className="text-xs text-gray-500">{exam.className} • {new Date(exam.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-6">No upcoming exams</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
