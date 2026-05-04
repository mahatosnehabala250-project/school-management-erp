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
  Calendar,
  AlertTriangle,
  TrendingUp,
  Eye,
  Award,
  Receipt,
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

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

const priorityBorderColor: Record<string, string> = {
  URGENT: 'border-l-red-500',
  HIGH: 'border-l-orange-400',
  MEDIUM: 'border-l-amber-400',
};

export default function ParentDashboard() {
  const { navigate, user } = useStore();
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

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const getGreeting = () => {
    const hour = today.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getAttendanceColor = (percent: number) => {
    if (percent >= 85) return { stroke: '#10b981', text: 'text-emerald-600', barBg: 'bg-emerald-500' };
    if (percent >= 70) return { stroke: '#f59e0b', text: 'text-amber-600', barBg: 'bg-amber-500' };
    return { stroke: '#ef4444', text: 'text-red-600', barBg: 'bg-red-500' };
  };

  const getAttendanceLabel = (percent: number) => {
    if (percent >= 85) return 'Excellent attendance!';
    if (percent >= 70) return 'Good, keep improving!';
    return 'Needs attention';
  };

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
      {/* Header with date and greeting */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4 }}>
        <h1 className="text-xl font-bold text-gray-900">{getGreeting()}, {user?.name}</h1>
        <div className="flex items-center gap-1.5 mt-1">
          <Calendar className="h-3.5 w-3.5 text-emerald-600" />
          <p className="text-sm text-gray-500">{formattedDate}</p>
        </div>
      </motion.div>

      {/* Quick Action Buttons */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.08 }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Eye, label: 'Attendance', bg: 'bg-emerald-100', color: 'text-emerald-600', hoverBg: 'hover:bg-emerald-50', hoverBorder: 'hover:border-emerald-200', view: 'attendance' as const },
            { icon: Award, label: 'Exam Results', bg: 'bg-amber-100', color: 'text-amber-600', hoverBg: 'hover:bg-amber-50', hoverBorder: 'hover:border-amber-200', view: 'exams' as const },
            { icon: Receipt, label: 'Fee Details', bg: 'bg-teal-100', color: 'text-teal-600', hoverBg: 'hover:bg-teal-50', hoverBorder: 'hover:border-teal-200', view: 'fees' as const },
            { icon: Bell, label: 'Notices', bg: 'bg-rose-100', color: 'text-rose-600', hoverBg: 'hover:bg-rose-50', hoverBorder: 'hover:border-rose-200', view: 'notices' as const },
          ].map((action) => (
            <Button
              key={action.label}
              variant="outline"
              className={`h-auto py-4 flex flex-col items-center gap-2.5 rounded-xl border-gray-100 ${action.hoverBg} ${action.hoverBorder} transition-all duration-200`}
              onClick={() => navigate(action.view)}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.bg}`}>
                <action.icon className={`h-5 w-5 ${action.color}`} />
              </div>
              <span className="text-xs font-semibold">{action.label}</span>
            </Button>
          ))}
        </div>
      </motion.div>

      {/* Children Cards */}
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : (
        data?.children.map((child, childIdx) => {
          const attColor = getAttendanceColor(child.attendancePercent);
          const ringRadius = 32;
          const circumference = 2 * Math.PI * ringRadius;
          const progress = (child.attendancePercent / 100) * circumference;
          const offset = circumference - progress;

          return (
            <motion.div
              key={child.id}
              {...fadeInUp}
              transition={{ duration: 0.4, delay: 0.15 + childIdx * 0.08 }}
            >
              <Card className="border-0 shadow-sm rounded-xl overflow-hidden">
                {/* Gradient header strip */}
                <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 ring-2 ring-emerald-50">
                      <User className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold text-gray-900">{child.name}</CardTitle>
                      <p className="text-xs text-gray-500">{child.admissionNo} &bull; {child.className}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Styled mini-cards with icon backgrounds */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-50 to-transparent border border-emerald-100/50">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 mb-2">
                        <ClipboardCheck className="h-4 w-4 text-emerald-600" />
                      </div>
                      <p className="text-lg font-bold text-gray-900">{child.attendancePercent}%</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">Attendance</p>
                    </div>
                    <div className="p-3 rounded-xl bg-gradient-to-br from-teal-50 to-transparent border border-teal-100/50">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 mb-2">
                        {child.feeStatus === 'PAID' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : child.feeStatus === 'UNPAID' ? (
                          <XCircle className="h-4 w-4 text-red-500" />
                        ) : (
                          <Clock className="h-4 w-4 text-amber-500" />
                        )}
                      </div>
                      <p className="text-lg font-bold text-gray-900">{child.feeStatus}</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">Fee Status</p>
                    </div>
                    <div className="p-3 rounded-xl bg-gradient-to-br from-amber-50 to-transparent border border-amber-100/50">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 mb-2">
                        <IndianRupee className="h-4 w-4 text-amber-600" />
                      </div>
                      <p className="text-lg font-bold text-gray-900">
                        {child.pendingFeeAmount > 0 ? `₹${child.pendingFeeAmount}` : '₹0'}
                      </p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">Pending</p>
                    </div>
                  </div>

                  {/* Attendance Trend mini visualization */}
                  <div className="mt-4 p-3 rounded-xl bg-gray-50/80 border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-emerald-600" />
                        <span className="text-xs font-semibold text-gray-700">Attendance Trend</span>
                      </div>
                      <span className={`text-xs font-bold ${attColor.text}`}>{child.attendancePercent}%</span>
                    </div>
                    <div className="flex items-center gap-4">
                      {/* SVG mini progress ring */}
                      <div className="relative flex-shrink-0">
                        <svg className="h-16 w-16" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r={ringRadius} fill="none" stroke="#f3f4f6" strokeWidth="10" />
                          <circle
                            cx="50" cy="50" r={ringRadius} fill="none"
                            stroke={attColor.stroke}
                            strokeWidth="10"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            strokeLinecap="round"
                            transform="rotate(-90 50 50)"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-sm font-bold text-gray-900">{child.attendancePercent}</span>
                          <span className="text-[8px] text-gray-400 leading-none">%</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="h-2.5 rounded-full bg-gray-200 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${child.attendancePercent}%` }}
                            transition={{ duration: 0.8, delay: 0.3 }}
                            className={`h-full rounded-full ${attColor.barBg}`}
                          />
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1.5">{getAttendanceLabel(child.attendancePercent)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 hover:border-emerald-300"
                      onClick={() => navigate('attendance')}
                    >
                      <Eye className="h-3.5 w-3.5 mr-1" />
                      Attendance
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs bg-amber-50 border-amber-200 text-amber-600 hover:bg-amber-100 hover:text-amber-700 hover:border-amber-300"
                      onClick={() => navigate('exams')}
                    >
                      <Award className="h-3.5 w-3.5 mr-1" />
                      Results
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs bg-teal-50 border-teal-200 text-teal-600 hover:bg-teal-100 hover:text-teal-700 hover:border-teal-300"
                      onClick={() => navigate('fees')}
                    >
                      <Receipt className="h-3.5 w-3.5 mr-1" />
                      Fees
                    </Button>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs bg-violet-50 border-violet-200 text-violet-600 hover:bg-violet-100 hover:text-violet-700 hover:border-violet-300"
                      onClick={() => navigate('homework')}
                    >
                      <BookOpen className="h-3.5 w-3.5 mr-1" />
                      Homework
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300"
                      onClick={() => navigate('timetable')}
                    >
                      <CalendarDays className="h-3.5 w-3.5 mr-1" />
                      Timetable
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })
      )}

      {/* Recent Notices */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.35 }}>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-emerald-600" />
              <CardTitle className="text-base font-semibold text-gray-900">Recent Notices</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('notices')} className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
              </div>
            ) : data?.recentNotices && data.recentNotices.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {data.recentNotices.map((notice) => (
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
            ) : (
              <div className="text-center py-6 text-gray-400 text-sm">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                No notices
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
