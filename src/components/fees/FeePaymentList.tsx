'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import MarkPaidDialog from './MarkPaidDialog';
import {
  IndianRupee,
  Search,
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Receipt,
  Printer,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface FeePaymentItem {
  id: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  className: string;
  feeName: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'PAID' | 'UNPAID' | 'PARTIAL';
  paymentMethod?: string;
  receiptNo?: string;
}

const statusConfig: Record<string, { color: string; icon: any; dotColor: string; label: string }> = {
  PAID: { color: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800', icon: CheckCircle2, dotColor: 'bg-emerald-500', label: 'Paid' },
  UNPAID: { color: 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800', icon: XCircle, dotColor: 'bg-red-500', label: 'Unpaid' },
  PARTIAL: { color: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800', icon: Clock, dotColor: 'bg-amber-500', label: 'Partial' },
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function formatAmount(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date();
}

export default function FeePaymentList() {
  const { user } = useStore();
  const isAdmin = user?.role === 'ADMIN';
  const isParent = user?.role === 'PARENT';

  const [payments, setPayments] = useState<FeePaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [markPaidItem, setMarkPaidItem] = useState<FeePaymentItem | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const data = await apiFetch<FeePaymentItem[]>('/api/fees');
      setPayments(data);
    } catch {
      // fallback empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = payments.filter((p) => {
    const matchSearch = p.studentName.toLowerCase().includes(search.toLowerCase()) ||
      p.admissionNo.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Stats
  const totalAmount = payments.reduce((s, p) => s + p.amount, 0);
  const paidAmount = payments.filter(p => p.status === 'PAID').reduce((s, p) => s + p.amount, 0);
  const pendingAmount = totalAmount - paidAmount;
  const pendingCount = payments.filter(p => p.status !== 'PAID').length;
  const overdueCount = payments.filter(p => p.status !== 'PAID' && isOverdue(p.dueDate)).length;

  const handlePaymentSuccess = () => {
    setMarkPaidItem(null);
    fetchData(); // Refresh list
  };

  return (
    <div className="space-y-4">
      {/* Summary Stats Bar */}
      {!loading && !isParent && (
        <div className="grid grid-cols-3 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/10 border border-emerald-200/60 dark:border-emerald-800/40 p-3 text-center"
          >
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase">Collected</p>
            <p className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">{formatAmount(paidAmount)}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-xl bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/10 border border-red-200/60 dark:border-red-800/40 p-3 text-center"
          >
            <p className="text-[10px] text-red-600 dark:text-red-400 font-semibold uppercase">Pending</p>
            <p className="text-base font-extrabold text-red-700 dark:text-red-400">{formatAmount(pendingAmount)}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/10 border border-amber-200/60 dark:border-amber-800/40 p-3 text-center"
          >
            <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold uppercase">Overdue</p>
            <p className="text-base font-extrabold text-amber-700 dark:text-amber-400">{overdueCount}</p>
          </motion.div>
        </div>
      )}

      {/* Overdue Warning for Parents */}
      {!loading && isParent && overdueCount > 0 && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/10 border border-amber-200/60 dark:border-amber-800/40 p-3"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40 shrink-0">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              {overdueCount} overdue fee{overdueCount > 1 ? 's' : ''} — please pay immediately
            </p>
            <p className="text-[10px] text-amber-600/70 dark:text-amber-400/60">Late payment charges may apply</p>
          </div>
        </motion.div>
      )}

      {/* Search & Filter */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="PAID">Paid</SelectItem>
            <SelectItem value="UNPAID">Unpaid</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Payment List */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
          {filtered.map((p, idx) => {
            const config = statusConfig[p.status] || statusConfig.UNPAID;
            const StatusIcon = config.icon;
            const overdue = p.status !== 'PAID' && isOverdue(p.dueDate);

            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.04 }}
              >
                <Card className={`border-0 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 bg-white dark:bg-gray-800/50 ${
                  overdue ? 'ring-1 ring-red-200 dark:ring-red-800' : ''
                }`}>
                  <CardContent className="p-3">
                    <div className="flex items-start gap-3">
                      {/* Status icon */}
                      <div className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 ${
                        p.status === 'PAID' ? 'bg-emerald-100 dark:bg-emerald-900/30' :
                        p.status === 'UNPAID' ? 'bg-red-100 dark:bg-red-900/30' :
                        'bg-amber-100 dark:bg-amber-900/30'
                      }`}>
                        <StatusIcon className={`h-4 w-4 ${
                          p.status === 'PAID' ? 'text-emerald-600 dark:text-emerald-400' :
                          p.status === 'UNPAID' ? 'text-red-600 dark:text-red-400' :
                          'text-amber-600 dark:text-amber-400'
                        }`} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                            {p.studentName}
                          </p>
                          <div className="flex items-center gap-1">
                            <span className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${config.color}`}>
                              {config.label}
                            </Badge>
                            {overdue && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-red-50 dark:bg-red-900/30 text-red-600 border-red-200 dark:border-red-800">
                                Overdue
                              </Badge>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {p.className} • {p.feeName}
                        </p>

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                            <span className="font-bold text-gray-700 dark:text-gray-200 text-sm">{formatAmount(p.amount)}</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Due: {formatDate(p.dueDate)}
                            </span>
                            {p.paidDate && (
                              <span className="text-emerald-600 dark:text-emerald-400">
                                ✅ Paid: {formatDate(p.paidDate)}
                              </span>
                            )}
                            {p.receiptNo && (
                              <span className="flex items-center gap-1 text-gray-400 dark:text-gray-500">
                                <Receipt className="h-3 w-3" />
                                <span className="font-mono text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                                  {p.receiptNo}
                                </span>
                              </span>
                            )}
                          </div>

                          {/* Action Buttons */}
                          {p.status === 'PAID' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-[10px] h-7 px-2.5 text-emerald-600 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                              onClick={() => toast.info('Receipt viewing available from payment history')}
                            >
                              <Printer className="h-3 w-3 mr-1" />
                              View
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              className={`text-[10px] h-7 px-2.5 shadow-sm ${
                                isAdmin
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white'
                              }`}
                              onClick={() => setMarkPaidItem(p)}
                            >
                              <CreditCard className="h-3 w-3 mr-1" />
                              {isAdmin ? 'Collect Fee' : 'Pay Now'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-10">
          <CreditCard className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">No fee records found</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">All fees are up to date!</p>
        </div>
      )}

      {/* Mark Paid / Pay Now Dialog */}
      {markPaidItem && (
        <MarkPaidDialog
          open={!!markPaidItem}
          onClose={() => setMarkPaidItem(null)}
          paymentId={markPaidItem.id}
          studentName={markPaidItem.studentName}
          feeName={markPaidItem.feeName}
          amount={markPaidItem.amount}
          className={markPaidItem.className}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}
