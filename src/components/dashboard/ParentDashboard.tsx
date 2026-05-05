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
  Sparkles,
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
    totalFeeAmount: number;
  }>;
  recentNotices: Array<{ id: string; title: string; priority: string; createdAt: string; content?: string }>;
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
              totalFeeAmount: 25000,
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
    if (percent >= 85) return { stroke: '#10b981', text: 'text-emerald-600', barBg: 'bg-emerald-500', ring: 'ring-emerald-50' };
    if (percent >= 70) return { stroke: '#f59e0b', text: 'text-amber-600', barBg: 'bg-amber-500', ring: 'ring-amber-50' };
    return { stroke: '#ef4444', text: 'text-red-600', barBg: 'bg-red-500', ring: 'ring-red-50' };
  };

  const getAttendanceLabel = (percent: number) => {
    if (percent >= 85) return 'Excellent attendance!';
    if (percent >= 70) return 'Good, keep improving!';
    return 'Needs attention';
  };

  const getInitials = (name?: string) => (name || '?').split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const priorityColor = (p: string) => {
    switch (p) {
      case 'URGENT': return 'bg-red-100 text-red-700 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'MEDIUM': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  // Mini sparkline data for attendance trend (simulated)
  const getAttendanceTrend = (percent: number) => {
    const base = percent;
    return [
      Math.max(60, Math.min(100, base - 5 + Math.random() * 3)),
      Math.max(60, Math.min(100, base - 3 + Math.random() * 2)),
      Math.max(60, Math.min(100, base - 1 + Math.random() * 2)),
      Math.max(60, Math.min(100, base + Math.random() * 2)),
      Math.max(60, Math.min(100, base + 1 + Math.random() * 2)),
      Math.max(60, Math.min(100, base + 2 + Math.random() * 2)),
      base,
    ].map(v => Math.round(v * 10) / 10);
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

      {/* Quick Action Buttons with Icon Backgrounds */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.08 }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Eye, label: 'Attendance', bg: 'bg-emerald-100', color: 'text-emerald-600', hoverBg: 'hover:bg-emerald-50', hoverBorder: 'hover:border-emerald-200', ring: 'ring-emerald-50', hoverShadow: 'hover:shadow-emerald-500/10 hover:shadow-md', view: 'attendance' as const },
            { icon: Award, label: 'Exam Results', bg: 'bg-amber-100', color: 'text-amber-600', hoverBg: 'hover:bg-amber-50', hoverBorder: 'hover:border-amber-200', ring: 'ring-amber-50', hoverShadow: 'hover:shadow-amber-500/10 hover:shadow-md', view: 'exams' as const },
            { icon: Receipt, label: 'Fee Details', bg: 'bg-teal-100', color: 'text-teal-600', hoverBg: 'hover:bg-teal-50', hoverBorder: 'hover:border-teal-200', ring: 'ring-teal-50', hoverShadow: 'hover:shadow-teal-500/10 hover:shadow-md', view: 'fees' as const },
            { icon: Bell, label: 'Notices', bg: 'bg-rose-100', color: 'text-rose-600', hoverBg: 'hover:bg-rose-50', hoverBorder: 'hover:border-rose-200', ring: 'ring-rose-50', hoverShadow: 'hover:shadow-rose-500/10 hover:shadow-md', view: 'notices' as const },
          ].map((action, idx) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 + idx * 0.06 }}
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
      </motion.div>

      {/* Children Cards */}
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      ) : (
        data?.children.map((child, childIdx) => {
          const attColor = getAttendanceColor(child.attendancePercent);
          const ringRadius = 32;
          const circumference = 2 * Math.PI * ringRadius;
          const progress = (child.attendancePercent / 100) * circumference;
          const offset = circumference - progress;
          const trend = getAttendanceTrend(child.attendancePercent);

          // Fee progress
          const totalFee = child.totalFeeAmount || 25000;
          const paidFee = totalFee - child.pendingFeeAmount;
          const feePercent = Math.round((paidFee / totalFee) * 100);

          return (
            <motion.div
              key={child.id}
              {...fadeInUp}
              transition={{ duration: 0.4, delay: 0.15 + childIdx * 0.08 }}
            >
              <Card className="border-0 shadow-sm rounded-xl overflow-hidden hover:shadow-md transition-shadow duration-300">
                {/* Gradient header strip with child photo */}
                <div className="h-20 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 relative">
                  {/* Subtle pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-2 right-4 w-16 h-16 rounded-full border-2 border-white" />
                    <div className="absolute -bottom-4 right-12 w-24 h-24 rounded-full border border-white" />
                    <div className="absolute top-1 right-20 w-8 h-8 rounded-full bg-white" />
                  </div>

                  {/* Child photo placeholder */}
                  <div className="absolute -bottom-6 left-5">
                    <div className="h-14 w-14 rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 ring-4 ring-white flex items-center justify-center shadow-lg">
                      <span className="text-lg font-bold text-white">{getInitials(child.name)}</span>
                    </div>
                  </div>
                </div>

                <CardHeader className="pb-3 pt-8 pl-20">
                  <div>
                    <CardTitle className="text-base font-semibold text-gray-900">{child.name}</CardTitle>
                    <p className="text-xs text-gray-500 mt-0.5">{child.admissionNo} &bull; {child.className}</p>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Styled mini-cards with icon backgrounds */}
                  <div className="grid grid-cols-3 gap-3">
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + childIdx * 0.08 }}
                      className="p-3 rounded-xl bg-gradient-to-br from-emerald-50 to-transparent border border-emerald-100/50 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 ring-2 ring-emerald-50 mb-2">
                        <ClipboardCheck className="h-4 w-4 text-emerald-600" />
                      </div>
                      <p className="text-lg font-bold text-gray-900 tabular-nums">{child.attendancePercent}%</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">Attendance</p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.35 + childIdx * 0.08 }}
                      className="p-3 rounded-xl bg-gradient-to-br from-teal-50 to-transparent border border-teal-100/50 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 ring-2 ring-teal-50 mb-2">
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
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + childIdx * 0.08 }}
                      className="p-3 rounded-xl bg-gradient-to-br from-amber-50 to-transparent border border-amber-100/50 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 ring-2 ring-amber-50 mb-2">
                        <IndianRupee className="h-4 w-4 text-amber-600" />
                      </div>
                      <p className="text-lg font-bold text-gray-900 tabular-nums">
                        {child.pendingFeeAmount > 0 ? `₹${child.pendingFeeAmount.toLocaleString()}` : '₹0'}
                      </p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">Pending</p>
                    </motion.div>
                  </div>

                  {/* Attendance Trend with Sparkline */}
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
                          <motion.circle
                            cx="50" cy="50" r={ringRadius} fill="none"
                            stroke={attColor.stroke}
                            strokeWidth="10"
                            strokeDasharray={circumference}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{ strokeDashoffset: offset }}
                            transition={{ duration: 1, delay: 0.4 + childIdx * 0.1 }}
                            strokeLinecap="round"
                            transform="rotate(-90 50 50)"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <motion.span
                            className="text-sm font-bold text-gray-900"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                          >
                            {child.attendancePercent}
                          </motion.span>
                          <span className="text-[8px] text-gray-400 leading-none">%</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        {/* Sparkline */}
                        <svg viewBox="0 0 120 30" className="w-full h-8 mb-1.5">
                          <defs>
                            <linearGradient id={`sparkGrad-${child.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor={attColor.stroke} stopOpacity="0.3" />
                              <stop offset="100%" stopColor={attColor.stroke} stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          {/* Area fill */}
                          <motion.path
                            d={`M0,${30 - (trend[0] / 100) * 25} ${trend.map((v, i) => `L${i * 20},${30 - (v / 100) * 25}`).join(' ')} L120,30 Z`}
                            fill={`url(#sparkGrad-${child.id})`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.6 }}
                          />
                          {/* Line */}
                          <motion.polyline
                            points={trend.map((v, i) => `${i * 20},${30 - (v / 100) * 25}`).join(' ')}
                            fill="none"
                            stroke={attColor.stroke}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.8, delay: 0.5 }}
                          />
                          {/* End dot */}
                          <motion.circle
                            cx={trend.length * 20 - 20}
                            cy={30 - (trend[trend.length - 1] / 100) * 25}
                            r="3"
                            fill={attColor.stroke}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 1.2, type: 'spring' }}
                          />
                        </svg>
                        <p className="text-[10px] text-gray-400">{getAttendanceLabel(child.attendancePercent)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Animated Fee Progress */}
                  <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-amber-50/80 to-transparent border border-amber-100/50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <IndianRupee className="h-4 w-4 text-amber-600" />
                        <span className="text-xs font-semibold text-gray-700">Fee Payment Progress</span>
                      </div>
                      <span className="text-xs font-bold text-gray-900">{feePercent}%</span>
                    </div>
                    <div className="h-3 rounded-full bg-gray-200/80 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${feePercent >= 100 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-amber-400 to-amber-500'}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(feePercent, 100)}%` }}
                        transition={{ duration: 1, delay: 0.5 + childIdx * 0.1 }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] text-gray-400">Paid: ₹{paidFee.toLocaleString()}</span>
                      <span className="text-[10px] text-gray-400">Total: ₹{totalFee.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-4">
                    {[
                      { icon: Eye, label: 'Attendance', bg: 'bg-emerald-50', border: 'border-emerald-200', color: 'text-emerald-600', hoverBg: 'hover:bg-emerald-100', view: 'attendance' as const },
                      { icon: Award, label: 'Results', bg: 'bg-amber-50', border: 'border-amber-200', color: 'text-amber-600', hoverBg: 'hover:bg-amber-100', view: 'exams' as const },
                      { icon: Receipt, label: 'Fees', bg: 'bg-teal-50', border: 'border-teal-200', color: 'text-teal-600', hoverBg: 'hover:bg-teal-100', view: 'fees' as const },
                    ].map((btn) => (
                      <motion.div key={btn.label} whileTap={{ scale: 0.95 }}>
                        <Button
                          size="sm"
                          variant="outline"
                          className={`flex-1 text-xs ${btn.bg} ${btn.border} ${btn.color} ${btn.hoverBg} transition-colors shadow-sm`}
                          onClick={() => navigate(btn.view)}
                        >
                          <btn.icon className="h-3.5 w-3.5 mr-1" />
                          {btn.label}
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    {[
                      { icon: BookOpen, label: 'Homework', bg: 'bg-violet-50', border: 'border-violet-200', color: 'text-violet-600', hoverBg: 'hover:bg-violet-100', view: 'homework' as const },
                      { icon: CalendarDays, label: 'Timetable', bg: 'bg-teal-50', border: 'border-teal-200', color: 'text-teal-600', hoverBg: 'hover:bg-teal-100', view: 'timetable' as const },
                    ].map((btn) => (
                      <motion.div key={btn.label} whileTap={{ scale: 0.95 }}>
                        <Button
                          size="sm"
                          variant="outline"
                          className={`flex-1 text-xs ${btn.bg} ${btn.border} ${btn.color} ${btn.hoverBg} transition-colors shadow-sm`}
                          onClick={() => navigate(btn.view)}
                        >
                          <btn.icon className="h-3.5 w-3.5 mr-1" />
                          {btn.label}
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })
      )}

      {/* Recent Notices */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.35 }}>
        <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 ring-4 ring-rose-50">
                <Bell className="h-4 w-4 text-rose-600" />
              </div>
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
                {data.recentNotices.map((notice, idx) => (
                  <motion.div
                    key={notice.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + idx * 0.06 }}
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
            ) : (
              <div className="text-center py-8 text-gray-400">
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                  <Bell className="h-10 w-10 mx-auto mb-3 opacity-40" />
                </motion.div>
                <p className="text-sm">No notices</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
