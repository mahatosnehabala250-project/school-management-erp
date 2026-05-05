'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, CreditCard, Banknote, Smartphone, Building2 } from 'lucide-react';
import { apiPut } from '@/lib/api';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import PaymentSuccessDialog from './PaymentSuccessDialog';

interface MarkPaidDialogProps {
  open: boolean;
  onClose: () => void;
  paymentId: string;
  studentName: string;
  feeName: string;
  amount: number;
  className: string;
  onSuccess: () => void;
}

const paymentMethods = [
  { value: 'CASH', label: 'Cash', icon: Banknote, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800' },
  { value: 'UPI', label: 'UPI / QR', icon: Smartphone, color: 'text-violet-600 bg-violet-50 dark:bg-violet-900/30 border-violet-200 dark:border-violet-800' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer', icon: Building2, color: 'text-teal-600 bg-teal-50 dark:bg-teal-900/30 border-teal-200 dark:border-teal-800' },
  { value: 'ONLINE', label: 'Online Payment', icon: CreditCard, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800' },
];

export default function MarkPaidDialog({
  open, onClose, paymentId, studentName, feeName, amount, className, onSuccess,
}: MarkPaidDialogProps) {
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'confirm' | 'processing' | 'success'>('form');
  const [receiptData, setReceiptData] = useState<any>(null);

  const formatAmount = (val: number) => `₹${val.toLocaleString('en-IN')}`;

  const selectedMethod = paymentMethods.find(m => m.value === paymentMethod);
  const MethodIcon = selectedMethod?.icon || CreditCard;

  const handleSubmit = async () => {
    setLoading(true);
    setStep('processing');
    try {
      const data = await apiPut<any>(`/api/fees/pay`, {
        paymentId,
        paymentMethod,
        amount,
      });

      setReceiptData({
        ...data,
        studentName: data.student?.user?.name || studentName,
        feeName: data.feeStructure?.name || feeName,
      });

      setStep('success');
      toast.success('Fee payment submitted successfully!', {
        description: `Receipt: ${data.receiptNo}`,
      });
      onSuccess();
    } catch (err: any) {
      toast.error('Payment failed', {
        description: err?.message || 'Please try again',
      });
      setStep('form');
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep('form');
    setLoading(false);
    setReceiptData(null);
    setPaymentMethod('CASH');
    onClose();
  };

  return (
    <>
      {/* Main Payment Dialog */}
      <Dialog open={open && step !== 'success'} onOpenChange={(o) => { if (!o) handleClose(); }}>
        <DialogContent className="max-w-md">
          <AnimatePresence mode="wait">
            {step === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <DialogHeader>
                  <DialogTitle className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
                      <CreditCard className="h-4 w-4 text-emerald-600" />
                    </div>
                    Collect Fee Payment
                  </DialogTitle>
                </DialogHeader>

                {/* Student & Fee Summary */}
                <div className="rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/10 border border-emerald-200/60 dark:border-emerald-800/40 p-4 mt-2">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{studentName}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{className} • {feeName}</p>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">{formatAmount(amount)}</span>
                    <span className="text-xs text-gray-400">+GST</span>
                  </div>
                </div>

                {/* Payment Method Selection */}
                <div className="mt-4 space-y-2">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment Method</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {paymentMethods.map((m) => {
                      const Icon = m.icon;
                      const isSelected = paymentMethod === m.value;
                      return (
                        <motion.button
                          key={m.value}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setPaymentMethod(m.value)}
                          className={`flex items-center gap-2.5 rounded-xl border-2 p-3 text-left transition-all duration-200 ${
                            isSelected
                              ? `${m.color} ring-2 ring-offset-1 ring-current/20`
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          <Icon className="h-5 w-5 shrink-0" />
                          <span className="text-sm font-medium">{m.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <DialogFooter className="gap-2 mt-4">
                  <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20"
                    onClick={() => setStep('confirm')}
                  >
                    Continue
                  </Button>
                </DialogFooter>
              </motion.div>
            )}

            {step === 'confirm' && (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <DialogHeader>
                  <DialogTitle className="text-base font-bold text-gray-900 dark:text-gray-100 text-center">
                    Confirm Payment
                  </DialogTitle>
                </DialogHeader>

                <div className="text-center py-4">
                  <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 mb-3">
                    <MethodIcon className="h-8 w-8 text-emerald-600" />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Collect <span className="font-bold text-gray-900 dark:text-gray-100">{formatAmount(amount)}</span> from
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-1">{studentName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">via {selectedMethod?.label}</p>
                </div>

                <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200/60 dark:border-amber-800/40 p-3 text-center">
                  <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                    ⚠️ Please verify the payment details before confirming
                  </p>
                </div>

                <DialogFooter className="gap-2 mt-4">
                  <Button type="button" variant="outline" onClick={() => setStep('form')} className="flex-1">
                    ← Back
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? (
                      <><Loader2 className="h-4 w-4 animate-spin mr-1" /> Processing...</>
                    ) : (
                      <>✓ Confirm & Save</>
                    )}
                  </Button>
                </DialogFooter>
              </motion.div>
            )}

            {step === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="py-10 text-center"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                  className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 mb-4"
                >
                  <Loader2 className="h-8 w-8 text-emerald-600 animate-spin" />
                </motion.div>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Processing Payment...</p>
                <p className="text-xs text-gray-400 mt-1">Please wait, do not close this window</p>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      {/* Success Confirmation Dialog */}
      <PaymentSuccessDialog
        open={step === 'success' && !!receiptData}
        receiptData={receiptData}
        onClose={handleClose}
      />
    </>
  );
}
