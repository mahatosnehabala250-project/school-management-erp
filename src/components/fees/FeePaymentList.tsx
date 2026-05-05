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
  Printer,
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

  const handlePrintReceipt = (p: FeePaymentItem) => {
    const paidDate = p.paidDate ? formatDate(p.paidDate) : formatDate(new Date().toISOString());
    const receiptNo = p.receiptNo || `RCP-${Date.now().toString(36).toUpperCase()}`;
    const paymentMethod = p.paymentMethod || 'N/A';
    const todayDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Fee Receipt - ${receiptNo}</title>
  <style>
    @page { size: A4; margin: 15mm; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1f2937; background: white; line-height: 1.5; }
    .receipt { max-width: 210mm; margin: 0 auto; }
    .receipt-header { text-align: center; padding: 20px; background: linear-gradient(135deg, #059669, #0d9488); color: white; border-radius: 12px; margin-bottom: 24px; }
    .receipt-header .school-name { font-size: 22px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; }
    .receipt-header .receipt-label { font-size: 13px; opacity: 0.9; margin-top: 4px; }
    .receipt-header .receipt-no { font-size: 11px; opacity: 0.8; margin-top: 8px; font-family: monospace; }
    .receipt-info { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; background: #f0fdf4; border-radius: 8px; padding: 16px 20px; margin-bottom: 20px; border: 1px solid #bbf7d0; }
    .receipt-info .item { font-size: 13px; }
    .receipt-info .label { color: #6b7280; font-weight: 500; }
    .receipt-info .value { color: #111827; font-weight: 600; }
    .amount-section { text-align: center; padding: 20px; background: #f0fdf4; border: 2px dashed #059669; border-radius: 12px; margin-bottom: 24px; }
    .amount-section .amount-label { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; }
    .amount-section .amount-value { font-size: 36px; font-weight: 800; color: #059669; margin-top: 4px; }
    .amount-section .amount-words { font-size: 12px; color: #9ca3af; margin-top: 4px; }
    .details-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    .details-table th { background: #059669; color: white; padding: 10px 16px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; }
    .details-table th:first-child { border-radius: 8px 0 0 0; }
    .details-table th:last-child { border-radius: 0 8px 0 0; }
    .details-table td { padding: 10px 16px; font-size: 13px; border-bottom: 1px solid #e5e7eb; }
    .signature-section { display: flex; justify-content: space-between; padding-top: 40px; margin-top: 40px; }
    .signature-block { text-align: center; width: 180px; }
    .signature-line { border-top: 1px solid #374151; margin-bottom: 6px; margin-top: 50px; }
    .signature-label { font-size: 11px; color: #374151; font-weight: 600; }
    .footer { text-align: center; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e7eb; }
    .footer p { font-size: 10px; color: #9ca3af; }
    .print-btn { text-align: center; margin-bottom: 20px; }
    .print-btn button { background: linear-gradient(135deg, #059669, #0d9488); color: white; border: none; padding: 10px 28px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: 0 2px 8px rgba(5, 150, 105, 0.3); }
    @media print { .print-btn { display: none !important; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } .receipt { max-width: none; } }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="print-btn"><button onclick="window.print()">Print Receipt</button></div>
    <div class="receipt-header">
      <div class="school-name">Vidya Mandir School</div>
      <div class="receipt-label">FEE PAYMENT RECEIPT</div>
      <div class="receipt-no">Receipt No: ${receiptNo}</div>
    </div>
    <div class="receipt-info">
      <div class="item"><span class="label">Student Name: </span><span class="value">${p.studentName}</span></div>
      <div class="item"><span class="label">Class: </span><span class="value">${p.className}</span></div>
      <div class="item"><span class="label">Admission No: </span><span class="value">${p.admissionNo}</span></div>
      <div class="item"><span class="label">Fee Structure: </span><span class="value">${p.feeName}</span></div>
    </div>
    <div class="amount-section">
      <div class="amount-label">Amount Paid</div>
      <div class="amount-value">${formatAmount(p.amount)}</div>
    </div>
    <table class="details-table">
      <thead><tr><th>Field</th><th>Details</th></tr></thead>
      <tbody>
        <tr><td>Payment Method</td><td>${paymentMethod}</td></tr>
        <tr><td>Paid Date</td><td>${paidDate}</td></tr>
        <tr><td>Receipt Number</td><td style="font-family: monospace;">${receiptNo}</td></tr>
        <tr><td>Print Date</td><td>${todayDate}</td></tr>
      </tbody>
    </table>
    <div class="signature-section">
      <div class="signature-block"><div class="signature-line"></div><div class="signature-label">Parent/Guardian</div></div>
      <div class="signature-block"><div class="signature-line"></div><div class="signature-label">Class Teacher</div></div>
      <div class="signature-block"><div class="signature-line"></div><div class="signature-label">Principal</div></div>
    </div>
    <div class="footer">
      <p>This is a computer generated receipt and does not require a physical signature.</p>
      <p>Vidya Mandir School — Excellence in Education</p>
    </div>
  </div>
</body>
</html>`;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
    }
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
                          {p.status === 'PAID' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-[10px] h-6 px-2 text-emerald-600 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                              onClick={(e) => { e.stopPropagation(); handlePrintReceipt(p); }}
                            >
                              <Printer className="h-3 w-3 mr-1" />
                              Receipt
                            </Button>
                          ) : (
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
          <CreditCard className="h-10 w-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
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
