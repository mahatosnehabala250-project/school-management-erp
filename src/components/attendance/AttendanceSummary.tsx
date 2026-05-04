'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import StatCard from '@/components/dashboard/StatCard';
import {
  ArrowLeft,
  BarChart3,
  Users,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';

interface ClassItem {
  id: string;
  name: string;
  section: string;
}

interface ClassAttendanceSummary {
  classId: string;
  className: string;
  totalStudents: number;
  avgAttendance: number;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
}

export default function AttendanceSummary() {
  const { navigate } = useStore();
  const [summaries, setSummaries] = useState<ClassAttendanceSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await apiFetch<ClassAttendanceSummary[]>('/api/attendance/summary');
        setSummaries(data);
      } catch {
        setSummaries([
          { classId: 'c1', className: 'Class 10-A', totalStudents: 35, avgAttendance: 94.5, trend: 'up', trendValue: '+2.1%' },
          { classId: 'c2', className: 'Class 10-B', totalStudents: 32, avgAttendance: 91.2, trend: 'up', trendValue: '+1.5%' },
          { classId: 'c3', className: 'Class 9-A', totalStudents: 38, avgAttendance: 88.7, trend: 'down', trendValue: '-0.8%' },
          { classId: 'c4', className: 'Class 9-B', totalStudents: 30, avgAttendance: 93.1, trend: 'neutral', trendValue: '0%' },
          { classId: 'c5', className: 'Class 8-A', totalStudents: 34, avgAttendance: 96.0, trend: 'up', trendValue: '+3.2%' },
          { classId: 'c6', className: 'Class 8-B', totalStudents: 36, avgAttendance: 85.4, trend: 'down', trendValue: '-1.5%' },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const overallAvg = summaries.length > 0
    ? Math.round(summaries.reduce((a, s) => a + s.avgAttendance, 0) / summaries.length * 10) / 10
    : 0;

  return (
    <div className="space-y-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('attendance')}
        className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
      >
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Attendance
      </Button>

      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Attendance Summary</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Class-wise attendance overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Classes"
          value={loading ? '...' : summaries.length}
          icon={BarChart3}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-100"
          loading={loading}
        />
        <StatCard
          title="Average Attendance"
          value={loading ? '...' : `${overallAvg}%`}
          icon={TrendingUp}
          iconColor="text-teal-600"
          iconBg="bg-teal-100"
          loading={loading}
        />
        <StatCard
          title="Total Students"
          value={loading ? '...' : summaries.reduce((a, s) => a + s.totalStudents, 0)}
          icon={Users}
          iconColor="text-amber-600"
          iconBg="bg-amber-100"
          loading={loading}
        />
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100">Class-wise Summary</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {summaries.map((s) => (
                <div key={s.classId} className="rounded-lg border border-gray-100 dark:border-gray-800 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
                        <Users className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{s.className}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{s.totalStudents} students</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${s.avgAttendance >= 90 ? 'text-emerald-600 dark:text-emerald-400' : s.avgAttendance >= 75 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>
                        {s.avgAttendance}%
                      </p>
                      <div className="flex items-center gap-1 justify-end">
                        {s.trend === 'up' && <TrendingUp className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />}
                        {s.trend === 'down' && <TrendingDown className="h-3 w-3 text-red-600 dark:text-red-400" />}
                        {s.trend === 'neutral' && <Minus className="h-3 w-3 text-gray-400 dark:text-gray-500" />}
                        <span className={`text-[10px] font-medium ${
                          s.trend === 'up' ? 'text-emerald-600 dark:text-emerald-400' :
                          s.trend === 'down' ? 'text-red-600 dark:text-red-400' : 'text-gray-400 dark:text-gray-500'
                        }`}>{s.trendValue}</span>
                      </div>
                    </div>
                  </div>
                  <Progress value={s.avgAttendance} className="h-2" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
