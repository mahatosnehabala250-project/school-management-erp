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
  User,
  ClipboardCheck,
  IndianRupee,
  Bell,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  BookOpen,
  CalendarDays,
} from 'lucide-react';

interface ParentDashboardData {
  children: Array<{
    id: string;
    name: string;
    admissionNo: string;
    className: string;
    attendancePercent: number;
    feeStatus: 'PAID' | 'UNPAID' | 'PARTIAL';
    pendingFeeAmount: number;
  }>;
  recentNotices: Array<{ id: string; title: string; priority: string; createdAt: string }>;
}

export default function ParentDashboard() {
  const { navigate } = useStore();
  const [data, setData] = useState<ParentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const d = await apiFetch<ParentDashboardData>('/api/dashboard/stats');
        setData(d);
      } catch {
        setData({
          children: [
            {
              id: '1',
              name: 'Aarav Suresh Kumar',
              admissionNo: 'ADM2024001',
              className: 'Class 10-A',
              attendancePercent: 94.5,
              feeStatus: 'PARTIAL',
              pendingFeeAmount: 5000,
            },
          ],
          recentNotices: [
            { id: '1', title: 'Parent-Teacher Meeting', priority: 'HIGH', createdAt: '2025-05-30' },
            { id: '2', title: 'Summer Vacation Notice', priority: 'MEDIUM', createdAt: '2025-05-25' },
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
        <h1 className="text-xl font-bold text-gray-900">Parent Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Your children&apos;s overview</p>
      </div>

      {/* Children Cards */}
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      ) : (
        data?.children.map((child) => (
          <Card key={child.id} className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                  <User className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold text-gray-900">{child.name}</CardTitle>
                  <p className="text-xs text-gray-500">{child.admissionNo} • {child.className}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-lg bg-gray-50">
                  <ClipboardCheck className="h-5 w-5 text-emerald-600 mx-auto mb-1" />
                  <p className="text-lg font-bold text-gray-900">{child.attendancePercent}%</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">Attendance</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-50">
                  {child.feeStatus === 'PAID' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 mx-auto mb-1" />
                  ) : child.feeStatus === 'UNPAID' ? (
                    <XCircle className="h-5 w-5 text-red-500 mx-auto mb-1" />
                  ) : (
                    <Clock className="h-5 w-5 text-amber-500 mx-auto mb-1" />
                  )}
                  <p className="text-lg font-bold text-gray-900">{child.feeStatus}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">Fee Status</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-50">
                  <IndianRupee className="h-5 w-5 text-amber-600 mx-auto mb-1" />
                  <p className="text-lg font-bold text-gray-900">
                    {child.pendingFeeAmount > 0 ? `₹${child.pendingFeeAmount}` : '₹0'}
                  </p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">Pending</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs text-emerald-600 border-emerald-200"
                  onClick={() => navigate('attendance')}
                >
                  View Attendance
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs text-emerald-600 border-emerald-200"
                  onClick={() => navigate('exams')}
                >
                  Exam Results
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs text-emerald-600 border-emerald-200"
                  onClick={() => navigate('fees')}
                >
                  Fee Details
                </Button>
              </div>
              <div className="flex gap-2 mt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs text-teal-600 border-teal-200 bg-teal-50/50"
                  onClick={() => navigate('homework')}
                >
                  <BookOpen className="h-3.5 w-3.5 mr-1" />
                  Homework
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs text-teal-600 border-teal-200 bg-teal-50/50"
                  onClick={() => navigate('timetable')}
                >
                  <CalendarDays className="h-3.5 w-3.5 mr-1" />
                  Timetable
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}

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
            <div className="space-y-2">
              {[1, 2].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
            </div>
          ) : data?.recentNotices && data.recentNotices.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {data.recentNotices.map((notice) => (
                <div key={notice.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <Bell className="h-4 w-4 text-gray-400 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900 truncate">{notice.title}</p>
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${
                        notice.priority === 'HIGH' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                        notice.priority === 'URGENT' ? 'bg-red-100 text-red-700 border-red-200' :
                        'bg-gray-100 text-gray-700 border-gray-200'
                      }`}>
                        {notice.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500">{new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">No notices</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
