'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiFetch, apiPost, apiPut } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  CalendarOff,
  Plus,
  Clock,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Send,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

// ─── Animation Variants ────────────────────────────────────────────

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

// ─── Helpers ───────────────────────────────────────────────────────

function getRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function calcDays(startDate: string, endDate: string): number {
  const s = new Date(startDate);
  const e = new Date(endDate);
  const diff = Math.ceil((e.getTime() - s.getTime()) / 86400000);
  return Math.max(diff, 1);
}

// ─── Types ─────────────────────────────────────────────────────────

interface LeaveItem {
  id: string;
  studentName: string;
  rollNumber: string;
  className: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy: string | null;
  approvedAt: string | null;
  createdAt: string;
}

interface ChildItem {
  id: string;
  name: string;
  rollNumber: string;
}

// ─── Status Config ─────────────────────────────────────────────────

type StatusType = 'PENDING' | 'APPROVED' | 'REJECTED';

const statusConfig: Record<StatusType, {
  label: string;
  color: string;
  bg: string;
  borderGradient: string;
  dotColor: string;
  icon: React.ElementType;
}> = {
  PENDING: {
    label: 'Pending',
    color: 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800',
    bg: 'bg-amber-50/50 dark:bg-amber-900/20',
    borderGradient: 'from-amber-400 to-yellow-400',
    dotColor: 'bg-amber-500',
    icon: AlertCircle,
  },
  APPROVED: {
    label: 'Approved',
    color: 'text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800',
    bg: 'bg-emerald-50/50 dark:bg-emerald-900/20',
    borderGradient: 'from-emerald-500 to-teal-500',
    dotColor: 'bg-emerald-500',
    icon: CheckCircle2,
  },
  REJECTED: {
    label: 'Rejected',
    color: 'text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800',
    bg: 'bg-red-50/50 dark:bg-red-900/20',
    borderGradient: 'from-red-500 to-rose-500',
    dotColor: 'bg-red-500',
    icon: XCircle,
  },
};

const filterTabs = [
  { key: 'all', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
];

// ─── Main Component ────────────────────────────────────────────────

export default function LeaveBoard() {
  const { user } = useStore();
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [studentChildren, setStudentChildren] = useState<ChildItem[]>([]);
  const [loadingChildren, setLoadingChildren] = useState(false);

  const canCreate = user?.role === 'STUDENT' || user?.role === 'PARENT';
  const canApprove = user?.role === 'ADMIN' || user?.role === 'TEACHER';

  const fetchLeaves = useCallback(async () => {
    try {
      const data = await apiFetch<LeaveItem[]>('/api/leaves');
      setLeaves(data);
    } catch {
      toast.error('Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  // Fetch children for parent
  useEffect(() => {
    if (user?.role === 'PARENT') {
      setLoadingChildren(true);
      apiFetch<any>('/api/dashboard/stats')
        .then((data) => {
          if (data.children) {
            setStudentChildren(
              data.children.map((c: any) => ({
                id: c.id,
                name: c.name,
                rollNumber: c.rollNumber || '',
              }))
            );
          }
        })
        .catch(() => {})
        .finally(() => setLoadingChildren(false));
    }
  }, [user?.role]);

  const handleCreate = async (formData: { startDate: string; endDate: string; reason: string; studentId?: string }) => {
    try {
      await apiPost('/api/leaves', formData);
      toast.success('Leave request submitted successfully!');
      setShowForm(false);
      fetchLeaves();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit leave request');
    }
  };

  const handleAction = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await apiPut(`/api/leaves/${id}`, { status });
      toast.success(`Leave request ${status.toLowerCase()} successfully!`);
      fetchLeaves();
    } catch (err: any) {
      toast.error(err.message || `Failed to ${status.toLowerCase()} leave`);
    }
  };

  const filteredLeaves = leaves.filter((l) =>
    activeFilter === 'all' ? true : l.status === activeFilter
  );

  const pendingCount = leaves.filter((l) => l.status === 'PENDING').length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        {...fadeInUp}
        transition={{ duration: 0.3 }}
      >
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Leave Requests</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {filteredLeaves.length} request{filteredLeaves.length !== 1 ? 's' : ''}
            {pendingCount > 0 && canApprove && (
              <span className="ml-1.5 inline-flex items-center gap-1 text-amber-600 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                {pendingCount} pending
              </span>
            )}
          </p>
        </div>
        {canCreate && (
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-200"
            size="sm"
          >
            <Plus className="h-4 w-4 mr-1" /> New Request
          </Button>
        )}
      </motion.div>

      {/* Filter Tabs */}
      <motion.div
        className="flex items-center gap-2 overflow-x-auto pb-1"
        {...fadeInUp}
        transition={{ duration: 0.3, delay: 0.08 }}
      >
        {filterTabs.map((tab) => {
          const count = tab.key === 'all'
            ? leaves.length
            : leaves.filter((l) => l.status === tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 whitespace-nowrap ${
                activeFilter === tab.key
                  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 shadow-sm'
                  : 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {tab.key !== 'all' && (
                <div className={`h-2 w-2 rounded-full ${activeFilter === tab.key ? 'bg-emerald-500' : statusConfig[tab.key as StatusType].dotColor}`} />
              )}
              {tab.label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                activeFilter === tab.key ? 'bg-emerald-200/70 text-emerald-700' : 'bg-gray-200/70 text-gray-500'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </motion.div>

      {/* Leave Cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredLeaves.length > 0 ? (
        <div className="space-y-3">
          {filteredLeaves.map((leave, idx) => (
            <LeaveCard
              key={leave.id}
              leave={leave}
              index={idx}
              canApprove={canApprove}
              onApprove={() => handleAction(leave.id, 'APPROVED')}
              onReject={() => handleAction(leave.id, 'REJECTED')}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          hasFilter={activeFilter !== 'all'}
          onClear={() => setActiveFilter('all')}
        />
      )}

      {/* New Request Dialog */}
      <LeaveRequestForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleCreate}
        isParent={user?.role === 'PARENT'}
        studentChildren={studentChildren}
        loadingChildren={loadingChildren}
      />
    </div>
  );
}

// ─── Leave Card ────────────────────────────────────────────────────

function LeaveCard({
  leave,
  index,
  canApprove,
  onApprove,
  onReject,
}: {
  leave: LeaveItem;
  index: number;
  canApprove: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  const config = statusConfig[leave.status as StatusType] || statusConfig.PENDING;
  const StatusIcon = config.icon;
  const days = calcDays(leave.startDate, leave.endDate);

  return (
    <motion.div
      {...fadeInUp}
      transition={{ duration: 0.35, delay: 0.06 * Math.min(index, 8) }}
    >
      <Card className={`border-0 shadow-sm hover:shadow-md transition-all duration-200 rounded-xl overflow-hidden ${config.bg}`}>
        <CardContent className="p-4">
          <div className="flex">
            {/* Gradient left border */}
            <div className={`w-1 rounded-full bg-gradient-to-b ${config.borderGradient} shrink-0 mr-3`} />

            <div className="min-w-0 flex-1">
              {/* Top row: Name + Status badge */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {leave.studentName}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                    {leave.className && (
                      <>
                        <span>{leave.className}</span>
                        <span className="text-gray-300 dark:text-gray-600">|</span>
                      </>
                    )}
                    <span>Roll #{leave.rollNumber}</span>
                  </div>
                </div>
                <Badge variant="outline" className={`text-[10px] px-2 py-0 shrink-0 ${config.color}`}>
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {config.label}
                </Badge>
              </div>

              {/* Date range + Duration */}
              <div className="flex items-center gap-3 mt-3 text-xs text-gray-600 dark:text-gray-300">
                <div className="flex items-center gap-1.5 bg-white/70 dark:bg-gray-800/70 rounded-lg px-2.5 py-1.5 shadow-sm">
                  <CalendarOff className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500" />
                  <span className="font-medium">
                    {formatDate(leave.startDate)}
                    {leave.startDate !== leave.endDate && (
                      <> — <span className="text-gray-400 dark:text-gray-500">{formatDate(leave.endDate)}</span></>
                    )}
                  </span>
                </div>
                <div className="bg-white/70 dark:bg-gray-800/70 rounded-lg px-2.5 py-1.5 shadow-sm">
                  <span className="text-gray-400 dark:text-gray-500">{days} day{days > 1 ? 's' : ''}</span>
                </div>
              </div>

              {/* Reason */}
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2.5 line-clamp-2 leading-relaxed">
                {leave.reason}
              </p>

              {/* Bottom row: Time + Actions */}
              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100/80 dark:border-gray-800">
                <span className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500">
                  <Clock className="h-3 w-3" />
                  {getRelativeTime(leave.createdAt)}
                </span>

                {/* Approve / Reject buttons for admin/teacher */}
                {canApprove && leave.status === 'PENDING' && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2.5 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border border-emerald-200 rounded-lg"
                      onClick={onApprove}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                      Approve
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2.5 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 rounded-lg"
                      onClick={onReject}
                    >
                      <XCircle className="h-3.5 w-3.5 mr-1" />
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Empty State ───────────────────────────────────────────────────

function EmptyState({ hasFilter, onClear }: { hasFilter: boolean; onClear: () => void }) {
  return (
    <motion.div
      className="text-center py-16"
      {...fadeInUp}
      transition={{ duration: 0.4 }}
    >
      <div className="relative inline-flex items-center justify-center mb-4">
        <div className="absolute h-24 w-24 rounded-full bg-emerald-50 dark:bg-emerald-950/30" />
        <div className="absolute h-18 w-18 rounded-full bg-emerald-100/60 dark:bg-emerald-900/20" style={{ width: '72px', height: '72px' }} />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
          <CalendarOff className="h-8 w-8 text-emerald-400 dark:text-emerald-500" />
        </div>
      </div>
      <p className="text-gray-700 dark:text-gray-300 font-semibold text-base">
        {hasFilter ? 'No matching requests' : 'No leave requests'}
      </p>
      <p className="text-gray-400 dark:text-gray-500 text-sm mt-1.5 max-w-xs mx-auto">
        {hasFilter
          ? 'Try adjusting your filters to see more results'
          : 'Leave requests will appear here once submitted'}
      </p>
      {hasFilter && (
        <Button
          variant="outline"
          className="mt-4 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
          size="sm"
          onClick={onClear}
        >
          Clear Filters
        </Button>
      )}
    </motion.div>
  );
}

// ─── Leave Request Form Dialog ─────────────────────────────────────

function LeaveRequestForm({
  open,
  onClose,
  onSubmit,
  isParent,
  studentChildren,
  loadingChildren,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { startDate: string; endDate: string; reason: string; studentId?: string }) => void;
  isParent: boolean;
  studentChildren: ChildItem[];
  loadingChildren: boolean;
}) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [childId, setChildId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      toast.error('End date cannot be before start date');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        startDate,
        endDate,
        reason: reason.trim(),
        ...(isParent && childId ? { studentId: childId } : {}),
      });
      // Reset form
      setStartDate('');
      setEndDate('');
      setReason('');
      setChildId('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-xl">
        {/* Gradient Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 -mx-6 -mt-6 px-6 pt-6 pb-4 rounded-t-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
              <Send className="h-5 w-5" />
              New Leave Request
            </DialogTitle>
            <p className="text-emerald-100 text-sm mt-0.5">
              Your request will be reviewed by the administration
            </p>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Child selector for parents */}
          {isParent && (
            <div className="space-y-1.5">
              <Label className="text-gray-700 dark:text-gray-300 font-medium">Student *</Label>
              {loadingChildren ? (
                <Skeleton className="h-9 w-full rounded-md" />
              ) : studentChildren.length > 0 ? (
                <Select value={childId} onValueChange={setChildId} required>
                  <SelectTrigger className="border-gray-200">
                    <SelectValue placeholder="Select student" />
                  </SelectTrigger>
                  <SelectContent>
                    {studentChildren.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} {c.rollNumber ? `(Roll #${c.rollNumber})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm text-gray-400">No students linked to your account</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-gray-700 dark:text-gray-300 font-medium">Start Date *</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="border-gray-200 focus-visible:ring-emerald-400 focus-visible:border-emerald-400"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700 dark:text-gray-300 font-medium">End Date *</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                min={startDate || undefined}
                className="border-gray-200 focus-visible:ring-emerald-400 focus-visible:border-emerald-400"
              />
            </div>
          </div>

          {/* Duration preview */}
          {startDate && endDate && new Date(endDate) >= new Date(startDate) && (
            <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CalendarOff className="h-4 w-4 text-emerald-500" />
              <span>
                <strong>{calcDays(startDate, endDate)}</strong> day{calcDays(startDate, endDate) > 1 ? 's' : ''} of leave
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-gray-700 dark:text-gray-300 font-medium">Reason *</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please describe the reason for your leave..."
              rows={4}
              required
              className="border-gray-200 focus-visible:ring-emerald-400 focus-visible:border-emerald-400 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-gray-200 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-200"
              disabled={submitting || (isParent && !childId)}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Submit Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
