'use client';

import { useEffect, useState } from 'react';
import { apiFetch, apiPost } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Save,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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

function getGrade(marks: number, maxMarks: number): { grade: string; color: string; bg: string } {
  const percent = maxMarks > 0 ? (marks / maxMarks) * 100 : 0;
  if (percent >= 90) return { grade: 'A+', color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/30' };
  if (percent >= 80) return { grade: 'A', color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' };
  if (percent >= 70) return { grade: 'B+', color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' };
  if (percent >= 60) return { grade: 'B', color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' };
  if (percent >= 50) return { grade: 'C', color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' };
  if (percent >= 40) return { grade: 'D', color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' };
  return { grade: 'F', color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30' };
}

function getProgressBarColor(percent: number): string {
  if (percent >= 80) return 'bg-gradient-to-r from-emerald-400 to-emerald-500';
  if (percent >= 60) return 'bg-gradient-to-r from-amber-400 to-amber-500';
  if (percent >= 40) return 'bg-gradient-to-r from-orange-400 to-orange-500';
  return 'bg-gradient-to-r from-red-400 to-red-500';
}

export default function MarkEntry() {
  const { selectedExamId, navigate } = useStore();
  const [exam, setExam] = useState<ExamInfo | null>(null);
  const [marks, setMarks] = useState<MarkEntryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAnimation, setSavedAnimation] = useState(false);
  const [focusedStudent, setFocusedStudent] = useState<string | null>(null);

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
      setSavedAnimation(true);
      setTimeout(() => setSavedAnimation(false), 2000);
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
        <p className="text-gray-500 dark:text-gray-400">Exam not found</p>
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
        className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
      >
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Exams
      </Button>

      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{exam.name}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{exam.subject} • {exam.className} • Max: {exam.maxMarks}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="text-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700"
        >
          <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{classAvg}</p>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Class Avg</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="text-center p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800"
        >
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{highest}</p>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Highest</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800"
        >
          <p className="text-lg font-bold text-red-600 dark:text-red-400">{lowest || '—'}</p>
          <p className="text-[10px] text-red-600 dark:text-red-400 uppercase tracking-wider">Lowest</p>
        </motion.div>
      </div>

      {/* Marks Entry */}
      <Card className="border-0 shadow-sm bg-white dark:bg-gray-800/50">
        <CardContent className="p-3">
          <div className="space-y-1.5">
            {marks.map((mark, idx) => {
              const percent = exam.maxMarks > 0 ? Math.round((mark.marksObtained / exam.maxMarks) * 100) : 0;
              const { grade, color, bg } = getGrade(mark.marksObtained, exam.maxMarks);
              const isFocused = focusedStudent === mark.studentId;

              return (
                <motion.div
                  key={mark.studentId}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.04 }}
                  className={`
                    flex items-center gap-3 rounded-xl border p-3 transition-all duration-200
                    ${isFocused
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-900/20 shadow-sm shadow-emerald-500/10'
                      : 'border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 hover:bg-gray-50/50 dark:hover:bg-gray-800/50'
                    }
                  `}
                >
                  {/* Roll Number */}
                  <span className="text-xs font-mono text-gray-400 dark:text-gray-500 w-6 text-center shrink-0 font-semibold">
                    {mark.rollNumber}
                  </span>

                  {/* Student Name + Progress Bar */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{mark.studentName}</span>
                      <Badge className={`text-[10px] px-1.5 py-0 border-0 font-bold ${bg} ${color}`}>
                        {grade}
                      </Badge>
                    </div>
                    {/* Progress bar */}
                    <div className="mt-1.5 h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${getProgressBarColor(percent)}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(percent, 100)}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.04, ease: 'easeOut' }}
                      />
                    </div>
                  </div>

                  {/* Mark Input */}
                  <div className="flex items-center gap-1 shrink-0">
                    <Input
                      type="number"
                      min={0}
                      max={exam.maxMarks}
                      value={mark.marksObtained || ''}
                      onChange={(e) => updateMarks(mark.studentId, e.target.value)}
                      onFocus={() => setFocusedStudent(mark.studentId)}
                      onBlur={() => setFocusedStudent(null)}
                      className={`
                        w-16 text-center h-8 text-sm font-semibold tabular-nums
                        ${isFocused
                          ? 'border-emerald-400 dark:border-emerald-600 ring-2 ring-emerald-100 dark:ring-emerald-900/50'
                          : ''}
                      `}
                      placeholder="—"
                    />
                    <span className="text-xs text-gray-400 dark:text-gray-500 w-8">
                      /{exam.maxMarks}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <motion.div
        animate={savedAnimation ? { scale: [1, 0.95, 1] } : {}}
        transition={{ duration: 0.4 }}
      >
        <Button
          onClick={handleSave}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-sm"
          disabled={saving}
        >
          <AnimatePresence mode="wait">
            {savedAnimation ? (
              <motion.div
                key="saved"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="flex items-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4" />
                Saved!
              </motion.div>
            ) : saving ? (
              <motion.div
                key="saving"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </motion.div>
            ) : (
              <motion.div
                key="save"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                Save Marks
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
      </motion.div>
    </div>
  );
}
