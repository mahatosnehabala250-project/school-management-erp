'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ReportCardPrint from './ReportCardPrint';
import {
  FileText,
  Calendar,
  Users,
  BookOpen,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ExamItem {
  id: string;
  name: string;
  type: string;
  date: string;
  subject: string;
  className: string;
  classId: string;
  maxMarks: number;
  totalStudents: number;
  status: 'UPCOMING' | 'COMPLETED' | 'IN_PROGRESS';
}

const typeColors: Record<string, { bg: string; text: string; border: string }> = {
  MIDTERM: { bg: 'bg-amber-50 dark:bg-amber-950/30', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
  FINAL: { bg: 'bg-emerald-50 dark:bg-emerald-950/30', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
  UNIT_TEST: { bg: 'bg-teal-50 dark:bg-teal-950/30', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800' },
  QUIZ: { bg: 'bg-violet-50 dark:bg-violet-950/30', text: 'text-violet-700 dark:text-violet-300', border: 'border-violet-200 dark:border-violet-800' },
};

const typeIcons: Record<string, string> = {
  MIDTERM: '📝',
  FINAL: '🎓',
  UNIT_TEST: '📋',
  QUIZ: '⚡',
};

const statusColors: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  UPCOMING: { bg: 'bg-sky-50 dark:bg-sky-950/30', text: 'text-sky-700 dark:text-sky-300', border: 'border-sky-200 dark:border-sky-800', dot: 'bg-sky-500' },
  COMPLETED: { bg: 'bg-gray-50 dark:bg-gray-800/50', text: 'text-gray-500 dark:text-gray-400', border: 'border-gray-200 dark:border-gray-700', dot: 'bg-gray-400' },
  IN_PROGRESS: { bg: 'bg-emerald-50 dark:bg-emerald-950/30', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800', dot: 'bg-emerald-500' },
};

const typeLabels: Record<string, string> = {
  MIDTERM: 'Mid-Term',
  FINAL: 'Final',
  UNIT_TEST: 'Unit Test',
  QUIZ: 'Quiz',
};

function getRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays > 1 && diffDays <= 7) return `In ${diffDays} days`;
  if (diffDays > 7 && diffDays <= 30) return `In ${Math.ceil(diffDays / 7)} weeks`;
  if (diffDays < 0 && diffDays >= -1) return 'Yesterday';
  if (diffDays < -1) return `${Math.abs(diffDays)} days ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ExamList() {
  const { navigate, user, setSelectedExam } = useStore();
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [classFilter, setClassFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [classes, setClasses] = useState<Array<{ id: string; name: string; section: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [examsData, classesData] = await Promise.all([
          apiFetch<ExamItem[]>('/api/exams'),
          apiFetch<Array<{ id: string; name: string; section: string }>>('/api/classes'),
        ]);
        setExams(examsData);
        setClasses(classesData);
      } catch {
        setExams([
          { id: '1', name: 'Mid-Term Examination', type: 'MIDTERM', date: '2025-06-15', subject: 'Mathematics', className: 'Class 10 - A', classId: 'c1', maxMarks: 100, totalStudents: 35, status: 'UPCOMING' },
          { id: '2', name: 'Unit Test 3', type: 'UNIT_TEST', date: '2025-06-10', subject: 'Science', className: 'Class 10 - A', classId: 'c1', maxMarks: 50, totalStudents: 35, status: 'UPCOMING' },
          { id: '3', name: 'Mid-Term Examination', type: 'MIDTERM', date: '2025-05-20', subject: 'English', className: 'Class 10 - A', classId: 'c1', maxMarks: 100, totalStudents: 35, status: 'COMPLETED' },
          { id: '4', name: 'Unit Test 2', type: 'UNIT_TEST', date: '2025-04-15', subject: 'Hindi', className: 'Class 9 - B', classId: 'c2', maxMarks: 50, totalStudents: 30, status: 'COMPLETED' },
          { id: '5', name: 'Annual Examination', type: 'FINAL', date: '2025-03-10', subject: 'Mathematics', className: 'Class 10 - A', classId: 'c1', maxMarks: 100, totalStudents: 35, status: 'COMPLETED' },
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

  const filteredExams = exams.filter((e) => {
    const matchClass = classFilter === 'all' || e.classId === classFilter;
    const matchType = typeFilter === 'all' || e.type === typeFilter;
    return matchClass && matchType;
  });

  const handleExamClick = (exam: ExamItem) => {
    if (exam.status === 'COMPLETED' && (user?.role === 'ADMIN' || user?.role === 'TEACHER')) {
      setSelectedExam(exam.id);
      navigate('exam-marks');
    } else if (exam.status === 'COMPLETED' && (user?.role === 'PARENT' || user?.role === 'STUDENT')) {
      setSelectedExam(exam.id);
      navigate('report-card');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Examinations</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{filteredExams.length} exams</p>
        </div>
        {(user?.role === 'STUDENT' || user?.role === 'PARENT') && (
          <ReportCardPrint />
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="All Classes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name} - {c.section}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="MIDTERM">Mid-Term</SelectItem>
            <SelectItem value="FINAL">Final</SelectItem>
            <SelectItem value="UNIT_TEST">Unit Test</SelectItem>
            <SelectItem value="QUIZ">Quiz</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Exam List */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : filteredExams.length > 0 ? (
        <div className="space-y-2">
          {filteredExams.map((exam, idx) => {
            const typeColor = typeColors[exam.type] || typeColors.MIDTERM;
            const statusColor = statusColors[exam.status] || statusColors.COMPLETED;
            const typeIcon = typeIcons[exam.type] || '📝';

            return (
              <motion.div
                key={exam.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.05 }}
              >
                <Card
                  className="border-0 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer bg-white dark:bg-gray-800/50"
                  onClick={() => handleExamClick(exam)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {/* Type icon */}
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${typeColor.bg} border ${typeColor.border} shrink-0`}>
                        <span className="text-lg">{typeIcon}</span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{exam.name}</p>
                          {/* Status dot + badge */}
                          <div className="flex items-center gap-1.5">
                            <span className={`h-1.5 w-1.5 rounded-full ${statusColor.dot} animate-pulse`} />
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${statusColor.bg} ${statusColor.text} ${statusColor.border}`}>
                              {(exam.status || 'COMPLETED').replace(/_/g, ' ')}
                            </Badge>
                          </div>
                          {/* Type badge */}
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${typeColor.bg} ${typeColor.text} ${typeColor.border}`}>
                            {typeLabels[exam.type] || exam.type}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />{exam.subject}</span>
                          <span className="flex items-center gap-1"><Users className="h-3 w-3" />{exam.className}</span>
                          <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />
                            {new Date(exam.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{getRelativeTime(exam.date)}</span>
                          <span className="font-medium">Max: {exam.maxMarks}</span>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-300 dark:text-gray-600 shrink-0 mt-2" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No exams found</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}
