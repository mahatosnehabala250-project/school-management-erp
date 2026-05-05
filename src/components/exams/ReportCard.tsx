'use client';

import { useCallback, useEffect, useState } from 'react';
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
  Printer,
  ArrowRight,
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

function getPrintGradeColor(grade: string): string {
  if (grade === 'A+' || grade === 'A') return '#059669';
  if (grade === 'B+' || grade === 'B') return '#d97706';
  if (grade === 'C') return '#ea580c';
  if (grade === 'D') return '#dc2626';
  return '#991b1b';
}

export default function ReportCard() {
  const { selectedExamId, navigate, user } = useStore();
  const [report, setReport] = useState<ReportCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPrintView, setShowPrintView] = useState(false);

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

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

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

  // Print-friendly view
  if (showPrintView) {
    const totalMax = report.subjects.reduce((sum, s) => sum + s.maxMarks, 0);
    const totalObtained = report.subjects.reduce((sum, s) => sum + s.marksObtained, 0);
    const overallPercent = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 10) / 10 : 0;
    const overallGrade = getGrade(totalObtained, totalMax);

    return (
      <div className="print-area no-print-skip" style={{ color: '#000', background: '#fff', minHeight: '100vh' }}>
        {/* Back button — hidden during actual print */}
        <div className="no-print" style={{ marginBottom: '12px' }}>
          <button
            onClick={() => setShowPrintView(false)}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Report Card
          </button>
        </div>

        {/* School Header */}
        <div style={{ textAlign: 'center', borderBottom: '3px double #059669', paddingBottom: '16px', marginBottom: '20px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '2px', textTransform: 'uppercase', color: '#065f46', margin: '0 0 4px 0' }}>
            VIDYA MANDIR SCHOOL
          </h1>
          <p style={{ fontSize: '12px', color: '#666', margin: '0' }}>123 Education Lane, New Delhi - 110001</p>
          <h2 style={{ fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '3px', color: '#059669', margin: '12px 0 4px 0' }}>
            Academic Report Card
          </h2>
          <p style={{ fontSize: '11px', color: '#888' }}>
            Academic Year: 2025-2026 | Examination: {report.examName}
          </p>
        </div>

        {/* Student Details */}
        <div style={{ border: '1px solid #d1d5db', borderRadius: '8px', background: '#f0fdf4', padding: '16px', marginBottom: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
            <div style={{ fontSize: '13px' }}>
              <span style={{ fontWeight: 500, color: '#666' }}>Student Name: </span>
              <span style={{ fontWeight: 600, color: '#111' }}>{report.studentName}</span>
            </div>
            <div style={{ fontSize: '13px' }}>
              <span style={{ fontWeight: 500, color: '#666' }}>Roll No: </span>
              <span style={{ fontWeight: 600, color: '#111' }}>{report.rollNumber}</span>
            </div>
            <div style={{ fontSize: '13px' }}>
              <span style={{ fontWeight: 500, color: '#666' }}>Class &amp; Section: </span>
              <span style={{ fontWeight: 600, color: '#111' }}>{report.className}</span>
            </div>
            <div style={{ fontSize: '13px' }}>
              <span style={{ fontWeight: 500, color: '#666' }}>Admission No: </span>
              <span style={{ fontWeight: 600, color: '#111' }}>{report.admissionNo}</span>
            </div>
          </div>
        </div>

        {/* Marks Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
          <thead>
            <tr>
              <th style={{ width: '40px', background: '#059669', color: '#fff', padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', borderTopLeftRadius: '8px' }}>#</th>
              <th style={{ background: '#059669', color: '#fff', padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Subject</th>
              <th style={{ width: '90px', background: '#059669', color: '#fff', padding: '10px 12px', textAlign: 'center', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Max Marks</th>
              <th style={{ width: '100px', background: '#059669', color: '#fff', padding: '10px 12px', textAlign: 'center', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Marks Obtained</th>
              <th style={{ width: '80px', background: '#059669', color: '#fff', padding: '10px 12px', textAlign: 'center', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Percentage</th>
              <th style={{ width: '70px', background: '#059669', color: '#fff', padding: '10px 12px', textAlign: 'center', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', borderTopRightRadius: '8px' }}>Grade</th>
            </tr>
          </thead>
          <tbody>
            {report.subjects.map((s, idx) => {
              const pct = s.maxMarks > 0 ? Math.round((s.marksObtained / s.maxMarks) * 100 * 10) / 10 : 0;
              const calcGrade = getGrade(s.marksObtained, s.maxMarks);
              return (
                <tr key={idx} style={{ background: idx % 2 === 0 ? '#fff' : '#f9fafb' }}>
                  <td style={{ borderBottom: '1px solid #e5e7eb', padding: '8px 12px', fontSize: '12px', color: '#666' }}>{idx + 1}</td>
                  <td style={{ borderBottom: '1px solid #e5e7eb', padding: '8px 12px', fontSize: '13px', fontWeight: 600, color: '#111' }}>{s.subject}</td>
                  <td style={{ borderBottom: '1px solid #e5e7eb', padding: '8px 12px', fontSize: '12px', textAlign: 'center', color: '#666' }}>{s.maxMarks}</td>
                  <td style={{ borderBottom: '1px solid #e5e7eb', padding: '8px 12px', fontSize: '13px', textAlign: 'center', fontWeight: 700, color: '#111' }}>{s.marksObtained}</td>
                  <td style={{ borderBottom: '1px solid #e5e7eb', padding: '8px 12px', fontSize: '12px', textAlign: 'center', color: '#666' }}>{pct}%</td>
                  <td style={{ borderBottom: '1px solid #e5e7eb', padding: '8px 12px', textAlign: 'center' }}>
                    <span style={{ display: 'inline-block', borderRadius: '9999px', padding: '2px 10px', fontSize: '11px', fontWeight: 700, color: '#fff', background: getPrintGradeColor(calcGrade) }}>
                      {calcGrade}
                    </span>
                  </td>
                </tr>
              );
            })}
            {/* Total Row */}
            <tr style={{ background: '#f0fdf4', borderTop: '2px solid #059669' }}>
              <td colSpan={2} style={{ padding: '10px 12px', fontSize: '13px', fontWeight: 700, color: '#065f46', borderBottom: '1px solid #e5e7eb' }}>TOTAL</td>
              <td style={{ padding: '10px 12px', fontSize: '14px', textAlign: 'center', fontWeight: 800, color: '#111', borderBottom: '1px solid #e5e7eb' }}>{totalMax}</td>
              <td style={{ padding: '10px 12px', fontSize: '14px', textAlign: 'center', fontWeight: 800, color: '#111', borderBottom: '1px solid #e5e7eb' }}>{totalObtained}</td>
              <td style={{ padding: '10px 12px', fontSize: '14px', textAlign: 'center', fontWeight: 800, color: '#065f46', borderBottom: '1px solid #e5e7eb' }}>{overallPercent}%</td>
              <td style={{ padding: '10px 12px', textAlign: 'center', borderBottom: '1px solid #e5e7eb' }}>
                <span style={{ display: 'inline-block', borderRadius: '9999px', padding: '2px 10px', fontSize: '12px', fontWeight: 700, color: '#fff', background: getPrintGradeColor(overallGrade) }}>
                  {overallGrade}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '24px' }}>
          <div style={{ border: '1px solid #d1fae5', borderRadius: '8px', background: '#f0fdf4', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#111' }}>{totalObtained}/{totalMax}</div>
            <div style={{ fontSize: '9px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: '#666', marginTop: '2px' }}>Total Marks</div>
          </div>
          <div style={{ border: '1px solid #fde68a', borderRadius: '8px', background: '#fffbeb', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#111' }}>{overallPercent}%</div>
            <div style={{ fontSize: '9px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: '#666', marginTop: '2px' }}>Overall Percentage</div>
          </div>
          <div style={{ border: '1px solid #d1fae5', borderRadius: '8px', background: '#f0fdf4', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#065f46' }}>{overallGrade}</div>
            <div style={{ fontSize: '9px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: '#666', marginTop: '2px' }}>Overall Grade</div>
          </div>
        </div>

        {/* Grading Scale Reference */}
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: '#555', marginBottom: '8px' }}>
            Grading Scale Reference
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {[
              { label: 'A+ : 90-100%', color: '#059669' },
              { label: 'A : 80-89%', color: '#10b981' },
              { label: 'B+ : 70-79%', color: '#d97706' },
              { label: 'B : 60-69%', color: '#f59e0b' },
              { label: 'C : 50-59%', color: '#ea580c' },
              { label: 'D : 40-49%', color: '#ef4444' },
              { label: 'F : Below 40%', color: '#991b1b' },
            ].map((g) => (
              <span key={g.label} style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '9999px', background: '#f3f4f6', padding: '4px 10px', fontSize: '11px', color: '#444' }}>
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '9999px', background: g.color }} />
                {g.label}
              </span>
            ))}
          </div>
        </div>

        {/* Signature Lines */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e5e7eb', paddingTop: '40px', marginTop: '8px' }}>
          <div style={{ width: '160px', textAlign: 'center' }}>
            <div style={{ marginTop: '40px', borderTop: '1px solid #9ca3af' }} />
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#555', marginTop: '4px' }}>Class Teacher</div>
          </div>
          <div style={{ width: '160px', textAlign: 'center' }}>
            <div style={{ marginTop: '40px', borderTop: '1px solid #9ca3af' }} />
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#555', marginTop: '4px' }}>Principal</div>
          </div>
        </div>

        {/* Date of Issue */}
        <div style={{ textAlign: 'right', fontSize: '11px', color: '#888', marginTop: '20px' }}>
          Date of Issue: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
        </div>

        {/* Print button — hidden during actual print */}
        <div className="no-print" style={{ textAlign: 'center', marginTop: '24px' }}>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-emerald-700 hover:to-teal-700 transition-all"
          >
            <Printer className="h-4 w-4" />
            Print Report Card
          </button>
        </div>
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
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPrintView(true)}
            className="flex items-center gap-1.5 text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-800 dark:hover:bg-emerald-950/30"
          >
            <Printer className="h-4 w-4" />
            <span className="hidden sm:inline">Print</span>
          </Button>
          <ReportCardPrint />
        </div>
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
