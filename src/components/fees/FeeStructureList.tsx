'use client';

import { useEffect, useState } from 'react';
import { apiFetch, apiPost } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, IndianRupee, Repeat } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface FeeStructureItem {
  id: string;
  name: string;
  description?: string;
  className: string;
  amount: number;
  frequency: string;
  isActive: boolean;
}

const freqConfig: Record<string, { label: string; color: string; icon: string }> = {
  MONTHLY: { label: 'Monthly', color: 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800', icon: '📅' },
  QUARTERLY: { label: 'Quarterly', color: 'bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800', icon: '🗓️' },
  YEARLY: { label: 'Yearly', color: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800', icon: '📆' },
  ONE_TIME: { label: 'One Time', color: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800', icon: '✨' },
};

function formatAmount(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export default function FeeStructureList() {
  const [structures, setStructures] = useState<FeeStructureItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await apiFetch<FeeStructureItem[]>('/api/fees/structures');
        setStructures(data);
      } catch {
        setStructures([
          { id: '1', name: 'Tuition Fee', description: 'Academic tuition fee', className: 'Class 10-A', amount: 5000, frequency: 'MONTHLY', isActive: true },
          { id: '2', name: 'Lab Fee', description: 'Science lab maintenance', className: 'Class 10-A', amount: 2000, frequency: 'QUARTERLY', isActive: true },
          { id: '3', name: 'Transport Fee', description: 'Bus transportation', className: 'Class 10-A', amount: 3000, frequency: 'MONTHLY', isActive: true },
          { id: '4', name: 'Sports Fee', description: 'Sports equipment and facilities', className: 'Class 9-B', amount: 1500, frequency: 'YEARLY', isActive: true },
          { id: '5', name: 'Library Fee', description: 'Library resources', className: 'Class 9-B', amount: 500, frequency: 'YEARLY', isActive: true },
          { id: '6', name: 'Admission Fee', description: 'One-time admission fee', className: 'Class 8-A', amount: 10000, frequency: 'ONE_TIME', isActive: true },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Fee Structures</h2>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">
          <Plus className="h-4 w-4 mr-1" /> Add Structure
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      ) : structures.length > 0 ? (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {structures.map((s, idx) => {
            const freq = freqConfig[s.frequency] || freqConfig.MONTHLY;

            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.05 }}
              >
                <Card className="border-0 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 bg-white dark:bg-gray-800/50">
                  <CardContent className="p-3">
                    <div className="flex items-start gap-3">
                      {/* Frequency icon */}
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 border border-emerald-100 dark:border-emerald-800 shrink-0">
                        <span className="text-lg">{freq.icon}</span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{s.name}</p>
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border ${freq.color}`}>
                            <Repeat className="h-2.5 w-2.5 mr-0.5" />
                            {freq.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.className}{s.description ? ` • ${s.description}` : ''}</p>
                        <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">{formatAmount(s.amount)}</p>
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
          <IndianRupee className="h-10 w-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">No fee structures found</p>
        </div>
      )}
    </div>
  );
}
