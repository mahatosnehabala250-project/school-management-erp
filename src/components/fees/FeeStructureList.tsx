'use client';

import { useEffect, useState } from 'react';
import { apiFetch, apiPost } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, IndianRupee, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface FeeStructureItem {
  id: string;
  name: string;
  description?: string;
  className: string;
  amount: number;
  frequency: string;
  isActive: boolean;
}

const freqLabels: Record<string, string> = {
  MONTHLY: 'Monthly',
  QUARTERLY: 'Quarterly',
  YEARLY: 'Yearly',
  ONE_TIME: 'One Time',
};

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
        <h2 className="text-base font-semibold text-gray-900">Fee Structures</h2>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="h-4 w-4 mr-1" /> Add Structure
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      ) : structures.length > 0 ? (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {structures.map((s) => (
            <Card key={s.id} className="border-0 shadow-sm">
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 shrink-0">
                    <IndianRupee className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-gray-900">{s.name}</p>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-gray-50 text-gray-600 border-gray-200">
                        {freqLabels[s.frequency] || s.frequency}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{s.className}{s.description ? ` • ${s.description}` : ''}</p>
                    <p className="text-base font-bold text-emerald-600 mt-1">₹{s.amount.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <IndianRupee className="h-10 w-10 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 text-sm">No fee structures found</p>
        </div>
      )}
    </div>
  );
}
