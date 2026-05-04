'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  FileText,
  Plus,
  Calendar,
  Users,
  BookOpen,
  ChevronRight,
} from 'lucide-react';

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

  // Filter by classId instead of className string
  const filteredExams = exams.filter((e) => {
    const matchClass = classFilter === 'all' || e.classId === classFilter;
    const matchType = typeFilter === 'all' || e.type === typeFilter;
    return matchClass && matchType;
  });

  const statusColors: Record<string, string> = {
    UPCOMING: 'bg-blue-100 text-blue-700 border-blue-200',
    COMPLETED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    IN_PROGRESS: 'bg-amber-100 text-amber-700 border-amber-200',
  };

  const typeLabels: Record<string, string> = {
    MIDTERM: 'Mid-Term',
    FINAL: 'Final',
    UNIT_TEST: 'Unit Test',
    QUIZ: 'Quiz',
  };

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
          <h1 className="text-xl font-bold text-gray-900">Examinations</h1>
          <p className="text-sm text-gray-500 mt-0.5">{filteredExams.length} exams</p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'STUDENT') && user?.role === 'STUDENT' && (
          <Button
            onClick={() => navigate('report-card')}
            variant="outline"
            size="sm"
            className="text-emerald-600 border-emerald-200"
          >
            <FileText className="h-4 w-4 mr-1" /> Report Card
          </Button>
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
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      ) : filteredExams.length > 0 ? (
        <div className="space-y-2">
          {filteredExams.map((exam) => (
            <Card
              key={exam.id}
              className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleExamClick(exam)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 shrink-0 mt-0.5">
                    <FileText className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-900">{exam.name}</p>
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${statusColors[exam.status] || ''}`}>
                        {(exam.status || 'COMPLETED').replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />{exam.subject}</span>
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{exam.className}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />
                        {new Date(exam.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span>Max: {exam.maxMarks}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-300 shrink-0 mt-2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No exams found</p>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}
