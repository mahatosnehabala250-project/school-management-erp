'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  Receipt,
  Printer,
  Download,
  Share2,
  Calendar,
  CreditCard,
  Banknote,
  Smartphone,
  Building2,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface PaymentSuccessDialogProps {
  open: boolean;
  onClose: () => void;
  receiptData: any;
}

const methodIcons: Record<string, any> = {
  CASH: Banknote,
  UPI: Smartphone,
  BANK_TRANSFER: Building2,
  ONLINE: CreditCard,
};

const methodLabels: Record<string, string> = {
  CASH: 'Cash',
  UPI: 'UPI / QR',
  BANK_TRANSFER: 'Bank Transfer',
  ONLINE: 'Online Payment',
};

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function formatAmount(amount: number): string {
  return `₹${(amount || 0).toLocaleString('en-IN')}`;
}

export default function PaymentSuccessDialog({ open, onClose, receiptData }: PaymentSuccessDialogProps) {
  if (!receiptData) return null;

  const MethodIcon = methodIcons[receiptData.paymentMethod] || CreditCard;
  const methodLabel = methodLabels[receiptData.paymentMethod] || receiptData.paymentMethod;

  const handlePrintReceipt = () => {
    const receiptNo = receiptData.receiptNo || `RCP-${Date.now()}`;
    const paidDate = receiptData.paidDate ? formatDate(receiptData.paidDate) : formatDate(new Date().toISOString());
    const todayDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    const studentName = receiptData.studentName || '—';
    const feeName = receiptData.feeName || '—';
    const className = receiptData.student?.class ? `${receiptData.student.class.name}-${receiptData.student.class.section}` : (receiptData.className || '—');
    const admissionNo = receiptData.student?.admissionNo || receiptData.admissionNo || '—';
    const amount = formatAmount(receiptData.amount);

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
    .success-badge { text-align: center; margin-bottom: 20px; }
    .success-badge span { display: inline-flex; align-items: center; gap: 6px; background: #ecfdf5; color: #059669; padding: 8px 20px; border-radius: 100px; font-size: 13px; font-weight: 600; border: 1px solid #a7f3d0; }
    .receipt-info { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; background: #f0fdf4; border-radius: 8px; padding: 16px 20px; margin-bottom: 20px; border: 1px solid #bbf7d0; }
    .receipt-info .item { font-size: 13px; }
    .receipt-info .label { color: #6b7280; font-weight: 500; }
    .receipt-info .value { color: #111827; font-weight: 600; }
    .amount-section { text-align: center; padding: 20px; background: #f0fdf4; border: 2px dashed #059669; border-radius: 12px; margin-bottom: 24px; }
    .amount-section .amount-label { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; }
    .amount-section .amount-value { font-size: 36px; font-weight: 800; color: #059669; margin-top: 4px; }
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
    <div class="print-btn"><button onclick="window.print()">🖨️ Print Receipt</button></div>
    <div class="receipt-header">
      <div class="school-name">Vidya Mandir School</div>
      <div class="receipt-label">FEE PAYMENT RECEIPT</div>
      <div class="receipt-no">Receipt No: ${receiptNo}</div>
    </div>
    <div class="success-badge"><span>✅ PAYMENT SUCCESSFUL</span></div>
    <div class="receipt-info">
      <div class="item"><span class="label">Student Name: </span><span class="value">${studentName}</span></div>
      <div class="item"><span class="label">Class: </span><span class="value">${className}</span></div>
      <div class="item"><span class="label">Admission No: </span><span class="value">${admissionNo}</span></div>
      <div class="item"><span class="label">Fee Structure: </span><span class="value">${feeName}</span></div>
    </div>
    <div class="amount-section">
      <div class="amount-label">Amount Paid</div>
      <div class="amount-value">${amount}</div>
    </div>
    <table class="details-table">
      <thead><tr><th>Field</th><th>Details</th></tr></thead>
      <tbody>
        <tr><td>Payment Method</td><td>${methodLabel}</td></tr>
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
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader className="sr-only">
          <DialogTitle>Payment Successful</DialogTitle>
        </DialogHeader>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, type: 'spring', stiffness: 300, damping: 25 }}
          className="text-center py-2"
        >
          {/* Success Animation */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 400, damping: 20 }}
            className="mx-auto mb-4"
          >
            <div className="relative inline-flex items-center justify-center">
              {/* Ring animation */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: [0.8, 1.3, 1], opacity: [0, 0.5, 0] }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="absolute h-24 w-24 rounded-full bg-emerald-400/20"
              />
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: [0.8, 1.5, 1], opacity: [0, 0.3, 0] }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="absolute h-28 w-28 rounded-full bg-emerald-400/10"
              />
              {/* Main circle */}
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 shadow-xl shadow-emerald-500/30">
                <motion.div
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.15, type: 'spring', stiffness: 400, damping: 15 }}
                >
                  <CheckCircle2 className="h-10 w-10 text-white" />
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-lg font-extrabold text-gray-900 dark:text-gray-100">
              Payment Successful! 🎉
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Fee has been collected and receipt generated
            </p>
          </motion.div>

          {/* Receipt Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-4 rounded-xl border border-emerald-200/60 dark:border-emerald-800/40 bg-gradient-to-b from-emerald-50/80 to-white dark:from-emerald-900/20 dark:to-gray-900 p-4 text-left"
          >
            {/* Receipt Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
                  <Receipt className="h-3.5 w-3.5 text-emerald-600" />
                </div>
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Receipt</span>
              </div>
              <span className="font-mono text-[10px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-md font-bold">
                {receiptData.receiptNo || '—'}
              </span>
            </div>

            {/* Amount */}
            <div className="text-center py-3 border-y border-dashed border-emerald-200 dark:border-emerald-800 my-2">
              <p className="text-xs text-gray-400 uppercase tracking-wider">Amount Collected</p>
              <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">
                {formatAmount(receiptData.amount)}
              </p>
            </div>

            {/* Details Grid */}
            <div className="space-y-2 mt-3">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Student</span>
                <span className="font-semibold text-gray-700 dark:text-gray-300">{receiptData.studentName || '—'}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Fee Type</span>
                <span className="font-semibold text-gray-700 dark:text-gray-300">{receiptData.feeName || '—'}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Method</span>
                <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <MethodIcon className="h-3 w-3" />
                  {methodLabel}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Paid On</span>
                <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(receiptData.paidDate)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Collected By</span>
                <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  School Admin
                </span>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex gap-2 mt-4"
          >
            <Button
              variant="outline"
              className="flex-1 text-xs"
              onClick={handlePrintReceipt}
            >
              <Printer className="h-3.5 w-3.5 mr-1" />
              Print Receipt
            </Button>
            <Button
              className="flex-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20"
              onClick={onClose}
            >
              Done ✓
            </Button>
          </motion.div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
