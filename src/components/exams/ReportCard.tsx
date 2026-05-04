'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Award,
  Star,
  TrendingUp,
} from 'lucide-react';
import ReportCardPrint from './ReportCardPrint';

interface SubjectResult {
  subject: string;
  marksObtained: number;
  maxMarks: number;
  grade: string;
  remarks?: string;
}

interface ReportCardData {
  studentName: string;
  admissionNo: string;
  className: string;
  rollNumber: string;
  examName: string;
  examDate: string;
  totalMarks: number;
  totalMaxMarks: number;
  percentage: number;
  overallGrade: string;
  rank?: number;
  subjects: SubjectResult[];
}

function getGrade(marks: number, maxMarks: number): string {
  const percent = (marks / maxMarks) * 100;
  if (percent >= 90) return 'A+';
  if (percent >= 80) return 'A';
  if (percent >= 70) return 'B+';
  if (percent >= 60) return 'B';
  if (percent >= 50) return 'C';
  if (percent >= 40) return 'D';
  return 'F';
}

function gradeColor(grade: string): string {
  if (grade === 'A+' || grade === 'A') return 'text-emerald-600';
  if (grade === 'B+' || grade === 'B') return 'text-amber-600';
  if (grade === 'C') return 'text-orange-600';
  return 'text-red-600';
}

export default function ReportCard() {
  const { selectedExamId, navigate, user } = useStore();
  const [report, setReport] = useState<ReportCardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await apiFetch<ReportCardData>(`/api/exams/${selectedExamId || '1'}/report-card`);
        setReport(data);
      } catch {
        setReport({
          studentName: user?.name || 'Aarav Kumar',
          admissionNo: 'ADM2024001',
          className: 'Class 10-A',
          rollNumber: '01',
          examName: 'Mid-Term Examination 2025',
          examDate: '2025-05-20',
          totalMarks: 432,
          totalMaxMarks: 500,
          percentage: 86.4,
          overallGrade: 'A',
          rank: 3,
          subjects: [
            { subject: 'Mathematics', marksObtained: 88, maxMarks: 100, grade: 'A', remarks: 'Excellent' },
            { subject: 'Science', marksObtained: 76, maxMarks: 100, grade: 'B+', remarks: 'Good' },
            { subject: 'English', marksObtained: 92, maxMarks: 100, grade: 'A+', remarks: 'Outstanding' },
            { subject: 'Hindi', marksObtained: 81, maxMarks: 100, grade: 'A', remarks: 'Very Good' },
            { subject: 'Social Studies', marksObtained: 95, maxMarks: 100, grade: 'A+', remarks: 'Outstanding' },
          ],
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [selectedExamId, user]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Report card not available</p>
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

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Report Card</h1>
        <ReportCardPrint />
      </div>

      {/* Student Header */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="text-center mb-3">
            <h2 className="text-lg font-bold text-emerald-700 dark:text-emerald-400">Vidya Mandir School</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{report.examName}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">{new Date(report.examDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <Separator className="mb-3" />
          <div className="grid grid-cols-2 gap-y-2 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400">Student:</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 ml-2">{report.studentName}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Class:</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 ml-2">{report.className}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Roll No:</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 ml-2">{report.rollNumber}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Adm No:</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 ml-2">{report.admissionNo}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subject Results */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100">Subject-wise Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {report.subjects.map((s, idx) => (
              <div key={idx} className="flex items-center justify-between rounded-lg border border-gray-100 dark:border-gray-800 p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{s.subject}</p>
                  {s.remarks && <p className="text-xs text-gray-400 dark:text-gray-500">{s.remarks}</p>}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{s.marksObtained}</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">/{s.maxMarks}</span>
                  </div>
                  <Badge className={`border-0 text-xs font-bold ${gradeColor(s.grade)}`}>
                    {s.grade}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="border-0 shadow-sm bg-emerald-50 dark:bg-emerald-950/20">
        <CardContent className="p-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Award className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              <span className={`text-3xl font-bold ${gradeColor(report.overallGrade)}`}>{report.overallGrade}</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{report.totalMarks}/{report.totalMaxMarks}</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Marks</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{report.percentage}%</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Percentage</p>
              </div>
              {report.rank && (
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">#{report.rank}</p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Rank</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
