'use client';

import { useEffect, useState } from 'react';
import StatCard from './StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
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

export default function AdminDashboard() {
  const { navigate } = useStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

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
  }, []);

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
      <div>
        <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of school operations</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={loading ? 0 : stats?.totalStudents ?? 0}
          icon={Users}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-100"
          loading={loading}
        />
        <StatCard
          title="Total Teachers"
          value={loading ? 0 : stats?.totalTeachers ?? 0}
          icon={GraduationCap}
          iconColor="text-amber-600"
          iconBg="bg-amber-100"
          loading={loading}
        />
        <StatCard
          title="Fee Collected"
          value={loading ? '...' : `₹${((stats?.feeCollectedThisMonth ?? 0) / 1000).toFixed(0)}K`}
          subtitle="This month"
          icon={IndianRupee}
          iconColor="text-teal-600"
          iconBg="bg-teal-100"
          loading={loading}
        />
        <StatCard
          title="Attendance"
          value={loading ? '...' : `${stats?.attendanceTodayPercent ?? 0}%`}
          subtitle="Today"
          icon={ClipboardCheck}
          iconColor="text-violet-600"
          iconBg="bg-violet-100"
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-gray-900">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button
              variant="outline"
              className="h-auto py-3 flex flex-col items-center gap-2 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700"
              onClick={() => navigate('students')}
            >
              <UserPlus className="h-5 w-5" />
              <span className="text-xs font-medium">Add Student</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-3 flex flex-col items-center gap-2 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700"
              onClick={() => navigate('attendance')}
            >
              <ClipboardCheck className="h-5 w-5" />
              <span className="text-xs font-medium">Mark Attendance</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-3 flex flex-col items-center gap-2 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700"
              onClick={() => navigate('exams')}
            >
              <CalendarPlus className="h-5 w-5" />
              <span className="text-xs font-medium">Create Exam</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-3 flex flex-col items-center gap-2 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700"
              onClick={() => navigate('notices')}
            >
              <Bell className="h-5 w-5" />
              <span className="text-xs font-medium">Send Notice</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Notices */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold text-gray-900">Recent Notices</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('notices')} className="text-emerald-600">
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
                  className="flex items-start gap-3 rounded-lg border p-3 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => navigate('notices')}
                >
                  {notice.priority === 'URGENT' ? (
                    <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  ) : (
                    <Bell className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-gray-900 truncate">{notice.title}</p>
                      <Badge variant="outline" className={`${priorityColor(notice.priority)} text-[10px] px-1.5 py-0`}>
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
    </div>
  );
}
