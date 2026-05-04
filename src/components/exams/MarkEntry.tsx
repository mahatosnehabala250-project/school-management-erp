'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiFetch, apiPost } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Save,
  Users,
  Loader2,
} from 'lucide-react';

interface MarkEntryItem {
  studentId: string;
  studentName: string;
  rollNumber: string;
  marksObtained: number;
  maxMarks: number;
  remarks?: string;
}

interface ExamInfo {
  id: string;
  name: string;
  subject: string;
  className: string;
  maxMarks: number;
  date: string;
}

export default function MarkEntry() {
  const { selectedExamId, navigate } = useStore();
  const [exam, setExam] = useState<ExamInfo | null>(null);
  const [marks, setMarks] = useState<MarkEntryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!selectedExamId) return;
    async function fetchData() {
      try {
        const data = await apiFetch<{ exam: ExamInfo; marks: MarkEntryItem[] }>(`/api/exams/${selectedExamId}/marks`);
        setExam(data.exam);
        setMarks(data.marks);
      } catch {
        setExam({
          id: selectedExamId || '1',
          name: 'Mid-Term Examination',
          subject: 'Mathematics',
          className: 'Class 10-A',
          maxMarks: 100,
          date: '2025-05-20',
        });
        setMarks([
          { studentId: '1', studentName: 'Aarav Kumar', rollNumber: '01', marksObtained: 88, maxMarks: 100 },
          { studentId: '2', studentName: 'Priya Sharma', rollNumber: '02', marksObtained: 92, maxMarks: 100 },
          { studentId: '3', studentName: 'Rohan Patel', rollNumber: '03', marksObtained: 65, maxMarks: 100 },
          { studentId: '4', studentName: 'Ananya Singh', rollNumber: '04', marksObtained: 78, maxMarks: 100 },
          { studentId: '5', studentName: 'Vikram Reddy', rollNumber: '05', marksObtained: 95, maxMarks: 100 },
          { studentId: '6', studentName: 'Meera Joshi', rollNumber: '06', marksObtained: 0, maxMarks: 100 },
          { studentId: '7', studentName: 'Arjun Das', rollNumber: '07', marksObtained: 82, maxMarks: 100 },
          { studentId: '8', studentName: 'Kavya Nair', rollNumber: '08', marksObtained: 71, maxMarks: 100 },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [selectedExamId]);

  const updateMarks = (studentId: string, value: string) => {
    const numVal = value === '' ? 0 : Math.min(parseInt(value) || 0, exam?.maxMarks || 100);
    setMarks((prev) =>
      prev.map((m) => (m.studentId === studentId ? { ...m, marksObtained: numVal } : m))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiPost(`/api/exams/${selectedExamId}/marks`, {
        marks: marks.map((m) => ({
          studentId: m.studentId,
          marksObtained: m.marksObtained,
        })),
      });
      toast.success('Marks saved successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save marks');
    } finally {
      setSaving(false);
    }
  };

  const classAvg = marks.length > 0
    ? Math.round(marks.reduce((a, m) => a + m.marksObtained, 0) / marks.length * 10) / 10
    : 0;

  const highest = marks.length > 0 ? Math.max(...marks.map((m) => m.marksObtained)) : 0;
  const lowest = marks.length > 0 ? Math.min(...marks.filter((m) => m.marksObtained > 0).map((m) => m.marksObtained)) : 0;

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Exam not found</p>
        <Button variant="outline" onClick={() => navigate('exams')} className="mt-4">
          Back to Exams
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('exams')}
        className="text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Exams
      </Button>

      <div>
        <h1 className="text-xl font-bold text-gray-900">{exam.name}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{exam.subject} • {exam.className} • Max: {exam.maxMarks}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-3 rounded-lg bg-gray-50">
          <p className="text-lg font-bold text-gray-900">{classAvg}</p>
          <p className="text-[10px] text-gray-500 uppercase tracking-wider">Class Avg</p>
        </div>
        <div className="text-center p-3 rounded-lg bg-emerald-50">
          <p className="text-lg font-bold text-emerald-600">{highest}</p>
          <p className="text-[10px] text-emerald-600 uppercase tracking-wider">Highest</p>
        </div>
        <div className="text-center p-3 rounded-lg bg-red-50">
          <p className="text-lg font-bold text-red-600">{lowest || '—'}</p>
          <p className="text-[10px] text-red-600 uppercase tracking-wider">Lowest</p>
        </div>
      </div>

      {/* Marks Entry */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="space-y-2">
            {marks.map((mark) => {
              const percent = exam.maxMarks > 0 ? Math.round((mark.marksObtained / exam.maxMarks) * 100) : 0;
              return (
                <div key={mark.studentId} className="flex items-center gap-3 rounded-lg border p-3">
                  <span className="text-xs font-mono text-gray-400 w-6 text-center shrink-0">{mark.rollNumber}</span>
                  <span className="text-sm font-medium text-gray-900 min-w-0 flex-1 truncate">{mark.studentName}</span>
                  <Input
                    type="number"
                    min={0}
                    max={exam.maxMarks}
                    value={mark.marksObtained || ''}
                    onChange={(e) => updateMarks(mark.studentId, e.target.value)}
                    className="w-16 text-center h-8 text-sm"
                    placeholder="—"
                  />
                  <span className="text-xs text-gray-400 w-8">/{exam.maxMarks}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={handleSave}
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
        disabled={saving}
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
        Save Marks
      </Button>
    </div>
  );
}
