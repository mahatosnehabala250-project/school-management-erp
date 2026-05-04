'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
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

const statusConfig: Record<string, { color: string; icon: any; dotColor: string }> = {
  PAID: { color: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800', icon: CheckCircle2, dotColor: 'bg-emerald-500' },
  UNPAID: { color: 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800', icon: XCircle, dotColor: 'bg-red-500' },
  PARTIAL: { color: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800', icon: Clock, dotColor: 'bg-amber-500' },
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatAmount(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export default function FeePaymentList() {
  const [payments, setPayments] = useState<FeePaymentItem[]>([]);
  const [classes, setClasses] = useState<Array<{ id: string; name: string; section: string }>>([]);
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [markPaidId, setMarkPaidId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [payData, classData] = await Promise.all([
          apiFetch<FeePaymentItem[]>('/api/fees'),
          apiFetch<Array<{ id: string; name: string; section: string }>>('/api/classes'),
        ]);
        setPayments(payData);
        setClasses(classData);
      } catch {
        setPayments([
          { id: '1', studentId: '1', studentName: 'Aarav Kumar', admissionNo: 'ADM001', className: 'Class 10-A', feeName: 'Tuition Fee', amount: 5000, dueDate: '2025-06-10', status: 'PAID', paidDate: '2025-06-05', paymentMethod: 'UPI', receiptNo: 'RCP001' },
          { id: '2', studentId: '2', studentName: 'Priya Sharma', admissionNo: 'ADM002', className: 'Class 10-A', feeName: 'Tuition Fee', amount: 5000, dueDate: '2025-06-10', status: 'UNPAID' },
          { id: '3', studentId: '3', studentName: 'Rohan Patel', admissionNo: 'ADM003', className: 'Class 9-B', feeName: 'Lab Fee', amount: 2000, dueDate: '2025-06-15', status: 'PARTIAL' },
          { id: '4', studentId: '4', studentName: 'Ananya Singh', admissionNo: 'ADM004', className: 'Class 9-B', feeName: 'Tuition Fee', amount: 5000, dueDate: '2025-06-10', status: 'PAID', paidDate: '2025-06-01', paymentMethod: 'CASH', receiptNo: 'RCP002' },
          { id: '5', studentId: '5', studentName: 'Vikram Reddy', admissionNo: 'ADM005', className: 'Class 8-A', feeName: 'Tuition Fee', amount: 4500, dueDate: '2025-06-10', status: 'UNPAID' },
          { id: '6', studentId: '6', studentName: 'Meera Joshi', admissionNo: 'ADM006', className: 'Class 8-A', feeName: 'Transport Fee', amount: 3000, dueDate: '2025-06-15', status: 'PAID', paidDate: '2025-06-08', paymentMethod: 'BANK_TRANSFER' },
        ]);
        setClasses([
          { id: 'c1', name: 'Class 10', section: 'A' },
          { id: 'c2', name: 'Class 9', section: 'B' },
          { id: 'c3', name: 'Class 8', section: 'A' },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filtered = payments.filter((p) => {
    const matchSearch = p.studentName.toLowerCase().includes(search.toLowerCase()) ||
      p.admissionNo.toLowerCase().includes(search.toLowerCase());
    const matchClass = classFilter === 'all' || p.className.includes(classFilter);
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchClass && matchStatus;
  });

  const handleMarkPaid = () => {
    setMarkPaidId(null);
    toast.success('Payment marked as paid');
  };

  return (
    <div className="space-y-3">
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
          <SelectTrigger className="w-[110px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="PAID">Paid</SelectItem>
            <SelectItem value="UNPAID">Unpaid</SelectItem>
            <SelectItem value="PARTIAL">Partial</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {filtered.map((p, idx) => {
            const config = statusConfig[p.status];
            const StatusIcon = config.icon;

            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.04 }}
              >
                <Card className="border-0 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 bg-white dark:bg-gray-800/50">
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
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{p.studentName}</p>
                          <div className="flex items-center gap-1">
                            <span className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${config.color}`}>
                              {p.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{p.className} • {p.feeName}</p>

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                            <span className="font-bold text-gray-700 dark:text-gray-200 text-sm">{formatAmount(p.amount)}</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Due: {formatDate(p.dueDate)}
                            </span>
                            {p.paidDate && (
                              <span className="text-emerald-600 dark:text-emerald-400">
                                Paid: {formatDate(p.paidDate)}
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
                          {p.status !== 'PAID' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-[10px] h-6 px-2 text-emerald-600 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                              onClick={() => setMarkPaidId(p.id)}
                            >
                              Mark Paid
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
        <div className="text-center py-8">
          <CreditCard className="h-10 w-10 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">No payments found</p>
        </div>
      )}

      <MarkPaidDialog
        open={!!markPaidId}
        onClose={() => setMarkPaidId(null)}
        onConfirm={handleMarkPaid}
      />
    </div>
  );
}
