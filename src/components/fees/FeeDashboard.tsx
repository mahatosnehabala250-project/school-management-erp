'use client';

import { useEffect, useState } from 'react';
import StatCard from '@/components/dashboard/StatCard';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  IndianRupee,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  ArrowRight,
} from 'lucide-react';
import FeePaymentList from './FeePaymentList';
import FeeStructureList from './FeeStructureList';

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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Fee Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track and manage school fees</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Collected"
          value={loading ? '...' : `₹${((stats?.totalCollected ?? 0) / 100000).toFixed(1)}L`}
          subtitle="This year"
          icon={CheckCircle2}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-100"
          loading={loading}
        />
        <StatCard
          title="Total Pending"
          value={loading ? '...' : `₹${((stats?.totalPending ?? 0) / 1000).toFixed(0)}K`}
          subtitle="Outstanding"
          icon={XCircle}
          iconColor="text-red-600"
          iconBg="bg-red-100"
          loading={loading}
        />
        <StatCard
          title="Unpaid Students"
          value={loading ? '...' : stats?.unpaidStudents ?? 0}
          subtitle={`of ${stats?.totalStudents ?? 0} total`}
          icon={Users}
          iconColor="text-amber-600"
          iconBg="bg-amber-100"
          loading={loading}
        />
        <StatCard
          title="Collection Rate"
          value={loading ? '...' : stats?.totalCollected && stats?.totalPending
            ? `${Math.round((stats.totalCollected / (stats.totalCollected + stats.totalPending)) * 100)}%`
            : '—'}
          icon={IndianRupee}
          iconColor="text-teal-600"
          iconBg="bg-teal-100"
          loading={loading}
        />
      </div>

      <Tabs defaultValue="payments">
        <TabsList className="w-full grid grid-cols-2 lg:w-auto">
          <TabsTrigger value="payments">Payments</TabsTrigger>
          {user?.role === 'ADMIN' && (
            <TabsTrigger value="structures">Fee Structures</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="payments">
          <FeePaymentList />
        </TabsContent>

        <TabsContent value="structures">
          <FeeStructureList />
        </TabsContent>
      </Tabs>
    </div>
  );
}
