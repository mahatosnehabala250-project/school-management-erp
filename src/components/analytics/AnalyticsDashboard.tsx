'use client';

import { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { motion, useInView } from 'framer-motion';
import {
  BarChart3,
  Download,
  Users,
  ClipboardCheck,
  GraduationCap,
  IndianRupee,
  BookOpen,
  Bus,
  TrendingUp,
  TrendingDown,
  Trophy,
  ArrowUpRight,
} from 'lucide-react';

// ── Types ──
interface AnalyticsData {
  studentDemographics: {
    totalStudents: number;
    genderDistribution: { MALE: number; FEMALE: number; OTHER: number };
    classEnrollment: Array<{ name: string; count: number }>;
  };
  attendanceTrends: {
    dailyAttendance: Array<{ date: string; rate: number }>;
    monthlyAverage: number;
  };
  academicPerformance: {
    subjectPerformance: Array<{ subject: string; averageMarks: number; averagePercent: number }>;
    gradeDistribution: { A: number; B: number; C: number; D: number; F: number };
  };
  feeCollection: {
    totalCollected: number;
    totalDue: number;
    totalFees: number;
    collectionRate: number;
    monthlyCollection: Array<{ month: string; amount: number }>;
    overdueCount: number;
  };
  libraryStats: {
    totalBooks: number;
    availableCopies: number;
    issuedBooks: number;
    overdueBooks: number;
    finesCollected: number;
  };
  transportStats: {
    totalRoutes: number;
    studentsUsingTransport: number;
    totalCapacity: number;
    capacityUtilization: number;
  };
  topPerformers: Array<{
    name: string;
    class: string;
    averageMarks: number;
    averagePercent: number;
    grade: string;
  }>;
}

// ── Animation Variants ──
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

// ── Color Helpers ──
const gradeColors: Record<string, { bg: string; text: string; ring: string }> = {
  A: { bg: 'bg-emerald-100 dark:bg-emerald-900/50', text: 'text-emerald-700 dark:text-emerald-300', ring: 'ring-emerald-200 dark:ring-emerald-700' },
  B: { bg: 'bg-teal-100 dark:bg-teal-900/50', text: 'text-teal-700 dark:text-teal-300', ring: 'ring-teal-200 dark:ring-teal-700' },
  C: { bg: 'bg-amber-100 dark:bg-amber-900/50', text: 'text-amber-700 dark:text-amber-300', ring: 'ring-amber-200 dark:ring-amber-700' },
  D: { bg: 'bg-orange-100 dark:bg-orange-900/50', text: 'text-orange-700 dark:text-orange-300', ring: 'ring-orange-200 dark:ring-orange-700' },
  F: { bg: 'bg-rose-100 dark:bg-rose-900/50', text: 'text-rose-700 dark:text-rose-300', ring: 'ring-rose-200 dark:ring-rose-700' },
};

const gradeDistributionColors = {
  A: '#059669',
  B: '#14b8a6',
  C: '#f59e0b',
  D: '#f97316',
  F: '#ef4444',
};

const genderColors = {
  MALE: '#059669',
  FEMALE: '#ec4899',
  OTHER: '#8b5cf6',
};

// ── SVG Donut Chart ──
function DonutChart({ data, size = 180, strokeWidth = 28 }: {
  data: Array<{ label: string; value: number; color: string }>;
  size?: number;
  strokeWidth?: number;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  const arcs = data.reduce<Array<typeof data[0] & { pct: number; offset: number; dashArray: string }>>((result, d) => {
    const prevAcc = result.reduce((sum, a) => sum + a.pct, 0);
    const pct = total > 0 ? d.value / total : 0;
    const offset = circumference * (1 - prevAcc);
    const dashArray = (pct * circumference).toString() + ' ' + circumference.toString();
    return [...result, { ...d, pct, offset, dashArray }];
  }, []);

  const initialDash = '0 ' + circumference.toString();

  return (
    <div ref={ref} className="flex flex-col items-center gap-3">
      <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} className="transform -rotate-90">
        <circle cx={center} cy={center} r={radius} fill="none" className="stroke-gray-100 dark:stroke-gray-800" strokeWidth={strokeWidth} />
        {arcs.map((arc, i) => (
          <motion.circle
            key={arc.label}
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={arc.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={arc.dashArray}
            strokeDashoffset={arc.offset}
            initial={{ strokeDasharray: initialDash }}
            animate={isInView ? { strokeDasharray: arc.dashArray } : {}}
            transition={{ duration: 1.2, delay: i * 0.2, ease: 'easeOut' }}
          />
        ))}
        <text x={center} y={center - 6} textAnchor="middle" className="fill-gray-900 dark:fill-gray-100" fontSize="24" fontWeight="700">
          {total}
        </text>
        <text x={center} y={center + 14} textAnchor="middle" className="fill-gray-400 dark:fill-gray-500" fontSize="11">
          Total
        </text>
      </svg>
      <div className="flex flex-wrap justify-center gap-3">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {d.label} <span className="font-semibold text-gray-900 dark:text-gray-100">{d.value}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SVG Line Chart ──
function LineChart({ data, width = 400, height = 160 }: {
  data: Array<{ date: string; rate: number }>;
  width?: number;
  height?: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const padding = { top: 20, right: 20, bottom: 30, left: 36 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  if (data.length < 2) {
    return <div className="flex items-center justify-center h-full text-sm text-gray-400">Not enough data</div>;
  }

  const maxRate = Math.max(...data.map(d => d.rate), 100);
  const minRate = Math.max(Math.min(...data.map(d => d.rate)) - 5, 0);
  const range = maxRate - minRate || 1;

  const points = data.map((d, i) => ({
    x: padding.left + (i / (data.length - 1)) * chartW,
    y: padding.top + chartH - ((d.rate - minRate) / range) * chartH,
    rate: d.rate,
    label: d.date.slice(5),
  }));

  const linePath = points.map((p, i) => (i === 0 ? 'M' : 'L') + p.x + ',' + p.y).join(' ');
  const areaPath = linePath + ' L' + points[points.length - 1].x + ',' + (padding.top + chartH) + ' L' + points[0].x + ',' + (padding.top + chartH) + ' Z';

  return (
    <div ref={ref} className="w-full overflow-x-auto">
      <svg viewBox={'0 0 ' + width + ' ' + height} className="w-full min-w-[320px]">
        <defs>
          <linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map((pct) => {
          const y = padding.top + chartH - ((pct - minRate) / range) * chartH;
          return (
            <g key={pct}>
              <line x1={padding.left} y1={y} x2={padding.left + chartW} y2={y} className="stroke-gray-100 dark:stroke-gray-800" strokeWidth="1" />
              <text x={padding.left - 6} y={y + 3} textAnchor="end" className="fill-gray-400 dark:fill-gray-600" fontSize="9">
                {pct}%
              </text>
            </g>
          );
        })}
        <motion.path
          d={areaPath}
          fill="url(#areaGradient)"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 0.3 }}
        />
        <motion.path
          d={linePath}
          fill="none"
          stroke="#059669"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={isInView ? { pathLength: 1 } : {}}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        {points.map((p, i) => (
          <motion.circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3.5"
            fill="#059669"
            stroke="white"
            strokeWidth="2"
            initial={{ scale: 0, opacity: 0 }}
            animate={isInView ? { scale: 1, opacity: 1 } : {}}
            transition={{ duration: 0.3, delay: 0.8 + i * 0.05 }}
          />
        ))}
        {points.filter((_, i) => data.length <= 8 || i % Math.ceil(data.length / 7) === 0).map((p, i) => (
          <text key={i} x={p.x} y={height - 6} textAnchor="middle" className="fill-gray-400 dark:fill-gray-600" fontSize="9">
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

// ── Horizontal Bar Chart ──
function HorizontalBarChart({ data, barColor = '#059669' }: {
  data: Array<{ name: string; value: number }>;
  barColor?: string;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <div ref={ref} className="space-y-2.5">
      {data.map((d, i) => {
        const barWidth = ((d.value / maxValue) * 100).toString() + '%';
        return (
          <div key={d.name} className="flex items-center gap-3">
            <span className="text-xs text-gray-600 dark:text-gray-400 w-28 truncate text-right font-medium">{d.name}</span>
            <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden relative">
              <motion.div
                className="h-full rounded-md"
                style={{ backgroundColor: barColor }}
                initial={{ width: 0 }}
                animate={isInView ? { width: barWidth } : {}}
                transition={{ duration: 0.8, delay: i * 0.08, ease: 'easeOut' }}
              />
            </div>
            <span className="text-xs font-semibold text-gray-900 dark:text-gray-100 w-8 text-right tabular-nums">{d.value}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── Vertical Bar Chart ──
function VerticalBarChart({ data }: {
  data: Array<{ subject: string; averagePercent: number }>;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const maxVal = Math.max(...data.map(d => d.averagePercent), 100);
  const barColors = ['#059669', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#f97316'];

  return (
    <div ref={ref} className="w-full">
      <div className="flex items-end justify-around gap-2" style={{ height: 140 }}>
        {data.map((d, i) => {
          const barHeight = ((d.averagePercent / maxVal) * 100).toString() + '%';
          return (
            <div key={d.subject} className="flex flex-col items-center gap-1 flex-1">
              <span className="text-[10px] font-bold text-gray-900 dark:text-gray-100 tabular-nums">{d.averagePercent}%</span>
              <div className="w-full flex justify-center" style={{ height: 110 }}>
                <motion.div
                  className="w-8 rounded-t-lg"
                  style={{ backgroundColor: barColors[i % barColors.length], marginTop: 'auto' }}
                  initial={{ height: 0 }}
                  animate={isInView ? { height: barHeight } : {}}
                  transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
                />
              </div>
              <span className="text-[9px] text-gray-500 dark:text-gray-400 truncate max-w-[48px] text-center leading-tight">{d.subject}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Circular Progress Ring ──
function ProgressRing({ value, size = 140, strokeWidth = 12, color = '#059669' }: {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const dashString = circumference.toString();

  return (
    <div ref={ref} className="flex flex-col items-center relative">
      <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} className="transform -rotate-90">
        <circle cx={center} cy={center} r={radius} fill="none" className="stroke-gray-100 dark:stroke-gray-800" strokeWidth={strokeWidth} />
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={dashString}
          strokeDashoffset={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={isInView ? { strokeDashoffset: circumference * (1 - value / 100) } : {}}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-2xl font-bold text-gray-900 dark:text-gray-100 tabular-nums"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.4, delay: 0.8 }}
        >
          {value}%
        </motion.span>
      </div>
    </div>
  );
}

// ── Stacked Horizontal Bar ──
function StackedBar({ data }: { data: { A: number; B: number; C: number; D: number; F: number } }) {
  const total = data.A + data.B + data.C + data.D + data.F;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  const segments = [
    { label: 'A', value: data.A, color: gradeDistributionColors.A },
    { label: 'B', value: data.B, color: gradeDistributionColors.B },
    { label: 'C', value: data.C, color: gradeDistributionColors.C },
    { label: 'D', value: data.D, color: gradeDistributionColors.D },
    { label: 'F', value: data.F, color: gradeDistributionColors.F },
  ];

  return (
    <div ref={ref} className="space-y-3">
      <div className="flex h-8 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
        {segments.map((seg, i) => {
          if (seg.value <= 0) return null;
          const barWidth = ((seg.value / total) * 100).toString() + '%';
          const showLabel = (seg.value / total) > 0.1;
          return (
            <motion.div
              key={seg.label}
              className="relative group flex items-center justify-center h-full"
              style={{ backgroundColor: seg.color }}
              initial={{ width: 0 }}
              animate={isInView ? { width: barWidth } : {}}
              transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
            >
              {showLabel && (
                <span className="text-[10px] font-bold text-white">{seg.label}</span>
              )}
            </motion.div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3 justify-center">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: seg.color }} />
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {seg.label} <span className="font-semibold text-gray-900 dark:text-gray-100">{seg.value}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Loading Skeleton ──
function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </div>
        <Skeleton className="h-10 w-28" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-64 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-48 rounded-xl" />
      <Skeleton className="h-56 rounded-xl" />
    </div>
  );
}

// ── Format Currency ──
function formatCurrency(amount: number): string {
  if (amount >= 100000) return '\u20B9' + (amount / 100000).toFixed(1) + 'L';
  if (amount >= 1000) return '\u20B9' + (amount / 1000).toFixed(1) + 'K';
  return '\u20B9' + amount;
}

// ═══════════════════════════════════════════════════════════
// ── Main Component ──
// ═══════════════════════════════════════════════════════════
export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const result = await apiFetch<AnalyticsData>('/api/analytics');
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  const handleExport = () => {
    if (!data) return;
    const report = {
      generatedAt: new Date().toISOString(),
      summary: {
        totalStudents: data.studentDemographics.totalStudents,
        avgAttendance: data.attendanceTrends.monthlyAverage,
        feeCollectionRate: data.feeCollection.collectionRate,
        libraryBooks: data.libraryStats.totalBooks,
        transportUtilization: data.transportStats.capacityUtilization,
      },
      topPerformers: data.topPerformers,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'school-analytics-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSkeleton />;

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <BarChart3 className="h-16 w-16 text-gray-200 dark:text-gray-700 mb-4" />
        <p className="text-gray-500 dark:text-gray-400 text-sm">{error || 'No analytics data available'}</p>
      </div>
    );
  }

  const last7Days = data.attendanceTrends.dailyAttendance.slice(-7);
  const genderData = [
    { label: 'Male', value: data.studentDemographics.genderDistribution.MALE, color: genderColors.MALE },
    { label: 'Female', value: data.studentDemographics.genderDistribution.FEMALE, color: genderColors.FEMALE },
    { label: 'Other', value: data.studentDemographics.genderDistribution.OTHER, color: genderColors.OTHER },
  ];

  const avgPerformance = data.academicPerformance.subjectPerformance.length > 0
    ? Math.round(data.academicPerformance.subjectPerformance.reduce((s, d) => s + d.averagePercent, 0) / data.academicPerformance.subjectPerformance.length)
    : 0;

  const genderSubtitle = data.studentDemographics.genderDistribution.MALE + 'M \u00B7 ' + data.studentDemographics.genderDistribution.FEMALE + 'F';

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4 }} className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/20">
            <BarChart3 className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Analytics &amp; Reports</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Comprehensive data-driven insights about your school</p>
          </div>
        </div>
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Button
            onClick={handleExport}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-md shadow-emerald-500/20"
          >
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </motion.div>
      </motion.div>

      {/* ── Data Cards Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            title: 'Total Students',
            value: data.studentDemographics.totalStudents.toString(),
            subtitle: genderSubtitle,
            icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/50',
            ring: 'ring-emerald-50 dark:ring-emerald-950', trend: <ArrowUpRight className="h-3 w-3 text-emerald-500" />,
          },
          {
            title: 'Avg. Attendance',
            value: data.attendanceTrends.monthlyAverage + '%',
            subtitle: data.attendanceTrends.monthlyAverage >= 80 ? 'Good trend' : 'Needs attention',
            icon: ClipboardCheck,
            color: data.attendanceTrends.monthlyAverage >= 80 ? 'text-teal-600' : 'text-amber-600',
            bg: data.attendanceTrends.monthlyAverage >= 80 ? 'bg-teal-100 dark:bg-teal-900/50' : 'bg-amber-100 dark:bg-amber-900/50',
            ring: data.attendanceTrends.monthlyAverage >= 80 ? 'ring-teal-50 dark:ring-teal-950' : 'ring-amber-50 dark:ring-amber-950',
            trend: data.attendanceTrends.monthlyAverage >= 80
              ? <TrendingUp className="h-3 w-3 text-teal-500" />
              : <TrendingDown className="h-3 w-3 text-amber-500" />,
          },
          {
            title: 'Avg. Performance',
            value: avgPerformance > 0 ? avgPerformance + '%' : 'N/A',
            subtitle: 'Across all subjects',
            icon: GraduationCap, color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-900/50',
            ring: 'ring-amber-50 dark:ring-amber-950', trend: <TrendingUp className="h-3 w-3 text-amber-500" />,
          },
          {
            title: 'Fee Collection',
            value: data.feeCollection.collectionRate + '%',
            subtitle: formatCurrency(data.feeCollection.totalCollected) + ' collected',
            icon: IndianRupee, color: 'text-violet-600', bg: 'bg-violet-100 dark:bg-violet-900/50',
            ring: 'ring-violet-50 dark:ring-violet-950',
            trend: data.feeCollection.overdueCount > 0
              ? <span className="text-[10px] text-rose-500 font-medium">{data.feeCollection.overdueCount} overdue</span>
              : <span className="text-[10px] text-emerald-500 font-medium">All clear</span>,
          },
          {
            title: 'Library Books',
            value: data.libraryStats.totalBooks.toString(),
            subtitle: data.libraryStats.availableCopies + ' available \u00B7 ' + data.libraryStats.issuedBooks + ' issued',
            icon: BookOpen, color: 'text-rose-600', bg: 'bg-rose-100 dark:bg-rose-900/50',
            ring: 'ring-rose-50 dark:ring-rose-950',
            trend: data.libraryStats.overdueBooks > 0
              ? <span className="text-[10px] text-amber-500 font-medium">{data.libraryStats.overdueBooks} overdue</span>
              : <span className="text-[10px] text-emerald-500 font-medium">All returned</span>,
          },
          {
            title: 'Transport Usage',
            value: data.transportStats.capacityUtilization + '%',
            subtitle: data.transportStats.studentsUsingTransport + '/' + data.transportStats.totalCapacity + ' seats',
            icon: Bus, color: 'text-teal-600', bg: 'bg-teal-100 dark:bg-teal-900/50',
            ring: 'ring-teal-50 dark:ring-teal-950',
            trend: <span className="text-[10px] text-gray-400">{data.transportStats.totalRoutes} routes</span>,
          },
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              {...fadeInUp}
              transition={{ duration: 0.4, delay: 0.08 + idx * 0.06 }}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
              className="rounded-xl bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-all duration-300 p-4 cursor-default border border-gray-100 dark:border-gray-800"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={'flex h-10 w-10 items-center justify-center rounded-lg ring-4 ' + card.ring + ' ' + card.bg + ' shrink-0'}>
                    <Icon className={'h-5 w-5 ' + card.color} />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{card.title}</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-0.5 tabular-nums">{card.value}</p>
                    <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">{card.subtitle}</p>
                  </div>
                </div>
                <div className="mt-1">{card.trend}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Charts Row 1: Donut + Line Chart ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.45 }}>
          <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300 dark:bg-gray-900 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/50 ring-4 ring-emerald-50 dark:ring-emerald-950">
                  <Users className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                Student Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DonutChart data={genderData} />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.5 }}>
          <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300 dark:bg-gray-900 dark:border-gray-800">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-100 dark:bg-teal-900/50 ring-4 ring-teal-50 dark:ring-teal-950">
                    <ClipboardCheck className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  </div>
                  Attendance Trend
                </CardTitle>
                <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border-0 text-[10px] font-bold">
                  Avg: {data.attendanceTrends.monthlyAverage}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <LineChart data={last7Days} />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Charts Row 2: Class Enrollment + Subject Performance ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.55 }}>
          <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300 dark:bg-gray-900 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50 ring-4 ring-amber-50 dark:ring-amber-950">
                  <GraduationCap className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                </div>
                Class Enrollment
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.studentDemographics.classEnrollment.length > 0 ? (
                <HorizontalBarChart data={data.studentDemographics.classEnrollment} barColor="#f59e0b" />
              ) : (
                <p className="text-sm text-gray-400 text-center py-6">No enrollment data</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.6 }}>
          <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300 dark:bg-gray-900 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/50 ring-4 ring-violet-50 dark:ring-violet-950">
                  <TrendingUp className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                </div>
                Subject Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.academicPerformance.subjectPerformance.length > 0 ? (
                <VerticalBarChart data={data.academicPerformance.subjectPerformance} />
              ) : (
                <p className="text-sm text-gray-400 text-center py-6">No performance data</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Charts Row 3: Fee Collection Ring + Grade Distribution ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.65 }}>
          <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300 dark:bg-gray-900 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/50 ring-4 ring-violet-50 dark:ring-violet-950">
                  <IndianRupee className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                </div>
                Fee Collection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <ProgressRing value={data.feeCollection.collectionRate} color="#8b5cf6" />
                </div>
                <div className="grid grid-cols-3 gap-4 w-full text-center">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100 tabular-nums">{formatCurrency(data.feeCollection.totalCollected)}</p>
                    <p className="text-[10px] text-gray-400">Collected</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums">{formatCurrency(data.feeCollection.totalDue)}</p>
                    <p className="text-[10px] text-gray-400">Due</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100 tabular-nums">{formatCurrency(data.feeCollection.totalFees)}</p>
                    <p className="text-[10px] text-gray-400">Total</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.7 }}>
          <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300 dark:bg-gray-900 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 dark:bg-rose-900/50 ring-4 ring-rose-50 dark:ring-rose-950">
                  <GraduationCap className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                </div>
                Grade Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <StackedBar data={data.academicPerformance.gradeDistribution} />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Top Performers Table ── */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.75 }}>
        <Card className="border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow duration-300 dark:bg-gray-900 dark:border-gray-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50 ring-4 ring-amber-50 dark:ring-amber-950">
                <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              </div>
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.topPerformers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-gray-800">
                      <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider pb-3 pr-4">Rank</th>
                      <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider pb-3 pr-4">Student</th>
                      <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider pb-3 pr-4 hidden sm:table-cell">Class</th>
                      <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider pb-3 pr-4">Avg. Marks</th>
                      <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider pb-3">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topPerformers.map((student, idx) => {
                      const gc = gradeColors[student.grade] || gradeColors.C;
                      return (
                        <motion.tr
                          key={student.name}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.8 + idx * 0.08 }}
                          className="border-b border-gray-50 dark:border-gray-800/50 last:border-0"
                        >
                          <td className="py-3 pr-4">
                            <div className={'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ' + (
                              idx === 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' :
                              idx === 1 ? 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300' :
                              idx === 2 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' :
                              'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                            )}>
                              {idx + 1}
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{student.name}</p>
                            <p className="text-xs text-gray-400 sm:hidden">{student.class}</p>
                          </td>
                          <td className="py-3 pr-4 hidden sm:table-cell">
                            <span className="text-sm text-gray-600 dark:text-gray-400">{student.class}</span>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 tabular-nums">{student.averageMarks}%</span>
                              <div className="w-16 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden hidden sm:block">
                                <motion.div
                                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                                  initial={{ width: 0 }}
                                  animate={{ width: student.averageMarks + '%' }}
                                  transition={{ duration: 0.8, delay: 1 + idx * 0.1 }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className={'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ring-1 ' + gc.bg + ' ' + gc.text + ' ' + gc.ring}>
                              {student.grade}
                            </span>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <Trophy className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">No performance data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
