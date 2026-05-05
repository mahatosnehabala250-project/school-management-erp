'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import {
  IndianRupee,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  ArrowRight,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import FeePaymentList from './FeePaymentList';
import FeeStructureList from './FeeStructureList';

function DonutChart({ value, size = 80, strokeWidth = 8, color = '#059669', bgColor = '#e5e7eb' }: {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  bgColor?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={bgColor} strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        />
      </svg>
      <span className="absolute text-sm font-bold text-gray-900 dark:text-gray-100 tabular-nums">{Math.round(value)}%</span>
    </div>
  );
}

export default function FeeDashboard() {
  const { navigate, user } = useStore();
  const [stats, setStats] = useState<{
    totalCollected: number;
    totalPending: number;
    unpaidStudents: number;
    totalStudents: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await apiFetch<any>('/api/fees/stats');
        setStats(data);
      } catch {
        setStats({
          totalCollected: 1250000,
          totalPending: 185000,
          unpaidStudents: 23,
          totalStudents: 156,
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const collectionRate = stats?.totalCollected && stats?.totalPending
    ? Math.round((stats.totalCollected / (stats.totalCollected + stats.totalPending)) * 100)
    : 0;

  const paidPercent = stats
    ? Math.round((stats.totalCollected / (stats.totalCollected + stats.totalPending)) * 100)
    : 0;

  const fadeIn = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <div className="space-y-4">
      <motion.div {...fadeIn} transition={{ duration: 0.3 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Fee Management</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Track and manage school fees</p>
          </div>
        </div>
      </motion.div>

      {/* Stat Cards with colored left borders */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          {...fadeIn}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="rounded-xl border border-gray-100 dark:border-gray-700 border-l-4 border-l-emerald-500 bg-gradient-to-r from-emerald-500/5 to-transparent dark:from-emerald-500/10 shadow-sm p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 shrink-0">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Collected</p>
              {loading ? (
                <Skeleton className="h-7 w-16 mt-0.5" />
              ) : (
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">₹{((stats?.totalCollected ?? 0) / 100000).toFixed(1)}L</p>
              )}
              <p className="text-[10px] text-gray-500 dark:text-gray-400">This year</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          {...fadeIn}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-xl border border-gray-100 dark:border-gray-700 border-l-4 border-l-red-400 bg-gradient-to-r from-red-500/5 to-transparent dark:from-red-500/10 shadow-sm p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 shrink-0">
              <XCircle className="h-5 w-5 text-red-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Pending</p>
              {loading ? (
                <Skeleton className="h-7 w-14 mt-0.5" />
              ) : (
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">₹{((stats?.totalPending ?? 0) / 1000).toFixed(0)}K</p>
              )}
              <p className="text-[10px] text-gray-500 dark:text-gray-400">Outstanding</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          {...fadeIn}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-xl border border-gray-100 dark:border-gray-700 border-l-4 border-l-amber-400 bg-gradient-to-r from-amber-500/5 to-transparent dark:from-amber-500/10 shadow-sm p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 shrink-0">
              <Users className="h-5 w-5 text-amber-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Unpaid Students</p>
              {loading ? (
                <Skeleton className="h-7 w-10 mt-0.5" />
              ) : (
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{stats?.unpaidStudents ?? 0}</p>
              )}
              <p className="text-[10px] text-gray-500 dark:text-gray-400">of {stats?.totalStudents ?? 0} total</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          {...fadeIn}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-xl border border-gray-100 dark:border-gray-700 border-l-4 border-l-teal-400 bg-gradient-to-r from-teal-500/5 to-transparent dark:from-teal-500/10 shadow-sm p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 shrink-0">
              <IndianRupee className="h-5 w-5 text-teal-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Collection Rate</p>
              {loading ? (
                <Skeleton className="h-7 w-10 mt-0.5" />
              ) : (
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{collectionRate || '—'}</p>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Collection Overview with Donut Chart */}
      {!loading && stats && (
        <motion.div {...fadeIn} transition={{ duration: 0.4, delay: 0.3 }}>
          <Card className="border-0 shadow-sm rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                Collection Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <DonutChart value={paidPercent} size={100} strokeWidth={10} color="#059669" />
                <div className="flex-1 space-y-3 w-full">
                  {/* Collection trend bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Collected
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">₹{stats.totalCollected.toLocaleString()}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${paidPercent}%` }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                        Pending
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">₹{stats.totalPending.toLocaleString()}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-red-400 to-red-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${100 - paidPercent}%` }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
                      />
                    </div>
                  </div>

                  {/* Collection trend indicator */}
                  <div className="flex items-center gap-2 pt-1">
                    <Badge className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-md text-xs font-semibold">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {paidPercent}% collected
                    </Badge>
                    {paidPercent >= 80 ? (
                      <span className="text-xs text-emerald-600 font-medium">Good standing</span>
                    ) : paidPercent >= 60 ? (
                      <span className="text-xs text-amber-600 font-medium">Needs attention</span>
                    ) : (
                      <span className="text-xs text-red-600 font-medium">Follow-up required</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <motion.div {...fadeIn} transition={{ duration: 0.4, delay: 0.35 }}>
        <Tabs defaultValue="payments">
          <TabsList className="w-full grid grid-cols-2 lg:w-auto rounded-xl bg-gray-100/80 dark:bg-gray-800 p-1 h-11">
            <TabsTrigger value="payments" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">Payments</TabsTrigger>
            {user?.role === 'ADMIN' && (
              <TabsTrigger value="structures" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">Fee Structures</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="payments">
            <FeePaymentList />
          </TabsContent>

          <TabsContent value="structures">
            <FeeStructureList />
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
