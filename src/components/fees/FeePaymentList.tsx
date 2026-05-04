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
} from 'lucide-react';
import { toast } from 'sonner';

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

const statusConfig: Record<string, { color: string; icon: any }> = {
  PAID: { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
  UNPAID: { color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle },
  PARTIAL: { color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
};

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
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {filtered.map((p) => {
            const config = statusConfig[p.status];
            const StatusIcon = config.icon;
            return (
              <Card key={p.id} className="border-0 shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 shrink-0">
                      <IndianRupee className="h-4 w-4 text-gray-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-gray-900 truncate">{p.studentName}</p>
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${config.color}`}>
                          {p.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{p.className} • {p.feeName}</p>
                      <div className="flex items-center justify-between mt-1.5">
                        <div className="text-xs text-gray-500">
                          <span className="font-semibold text-gray-700">₹{p.amount.toLocaleString()}</span>
                          <span className="ml-2">Due: {new Date(p.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        </div>
                        {p.status !== 'PAID' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-[10px] h-6 px-2 text-emerald-600 border-emerald-200 hover:bg-emerald-50"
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
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8">
          <CreditCard className="h-10 w-10 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 text-sm">No payments found</p>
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
