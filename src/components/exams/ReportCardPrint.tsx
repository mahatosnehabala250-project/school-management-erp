'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Loader2 } from 'lucide-react';

interface SubjectResult {
  name: string;
  code: string;
  marksObtained: number;
  maxMarks: number;
  grade: string;
  remarks: string;
}

interface ReportCardApiData {
  student: {
    name: string;
    email: string;
    phone?: string;
    rollNumber: string;
    admissionNo: string;
    dateOfBirth: string;
    gender: string;
    bloodGroup?: string;
  };
  class: {
    name: string;
    section: string;
    grade: number;
  };
  parent: {
    name: string;
    phone?: string;
  } | null;
  examName: string;
  subjects: SubjectResult[];
  totalMarks: number;
  percentage: number;
  grade: string;
  attendancePercentage: number;
  attendanceTotal: number;
  attendancePresent: number;
  academicYear: string;
  schoolName: string;
  schoolAddress: string;
  schoolPhone: string;
}

function getGradeColor(grade: string): string {
  if (grade === 'A+' || grade === 'A') return 'bg-emerald-500';
  if (grade === 'B+' || grade === 'B') return 'bg-amber-500';
  if (grade === 'C') return 'bg-orange-500';
  return 'bg-red-500';
}

export default function ReportCardPrint() {
  const { user, selectedExamId, selectedStudentId } = useStore();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ReportCardApiData | null>(null);
  const [visible, setVisible] = useState(false);

  const handleOpen = async () => {
    setLoading(true);
    try {
      let studentId = selectedStudentId;
      if (!studentId && user?.role === 'STUDENT') {
        const me = await apiFetch<{ id?: string; studentProfile?: { id: string } }>('/api/auth/me');
        studentId = me.studentProfile?.id || me.id;
      }
      if (!studentId) {
        studentId = '1';
      }

      const examParam = selectedExamId ? `?examId=${selectedExamId}` : '';
      const reportData = await apiFetch<ReportCardApiData>(`/api/report-card/${studentId}${examParam}`);
      setData(reportData);
      setVisible(true);
    } catch (err) {
      console.error('Failed to generate report card:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleClose = () => {
    setVisible(false);
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={handleOpen}
        disabled={loading}
        className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:from-emerald-700 hover:to-teal-700 transition-all disabled:opacity-50 print:hidden"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect width="12" height="8" x="6" y="14" />
          </svg>
        )}
        {loading ? 'Loading...' : 'Print'}
      </button>

      {/* Print Overlay */}
      {visible && data && (
        <div className="fixed inset-0 z-[100] bg-white print:static print:z-auto print:bg-white">
          {/* Control Bar - hidden on print */}
          <div className="flex items-center justify-between bg-gray-50 border-b px-6 py-3 print:hidden sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <svg className="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect width="12" height="8" x="6" y="14" />
              </svg>
              <span className="font-semibold text-gray-700">Print Preview</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-emerald-700 hover:to-teal-700 transition-all"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect width="12" height="8" x="6" y="14" />
                </svg>
                Print Report Card
              </button>
              <button
                onClick={handleClose}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
              >
                Close
              </button>
            </div>
          </div>

          {/* Report Card Content */}
          <div className="mx-auto max-w-[210mm] p-6 md:p-10 print:p-0 print:max-w-none print:mx-0">
            <div className="report-card-print">
              {/* School Header */}
              <div className="text-center border-b-[3px] border-double border-emerald-600 pb-4 mb-5">
                {/* School Logo Area */}
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md">
                  <svg className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c3 3 6 3 6 3s3 0 6-3v-5" />
                  </svg>
                </div>
                <h1 className="text-2xl font-extrabold uppercase tracking-wider text-emerald-800">
                  {data.schoolName}
                </h1>
                <p className="mt-1 text-xs text-gray-500">{data.schoolAddress}</p>
                <p className="text-xs text-gray-500">{data.schoolPhone}</p>
                <h2 className="mt-3 text-sm font-bold uppercase tracking-[3px] text-emerald-600">
                  Academic Report Card
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Academic Year: {data.academicYear} | Examination: {data.examName}
                </p>
              </div>

              {/* Student Information */}
              <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                  <div className="text-xs">
                    <span className="font-medium text-gray-500">Student Name: </span>
                    <span className="font-semibold text-gray-900">{data.student.name}</span>
                  </div>
                  <div className="text-xs">
                    <span className="font-medium text-gray-500">Class &amp; Section: </span>
                    <span className="font-semibold text-gray-900">{data.class.name} - {data.class.section}</span>
                  </div>
                  <div className="text-xs">
                    <span className="font-medium text-gray-500">Roll Number: </span>
                    <span className="font-semibold text-gray-900">{data.student.rollNumber}</span>
                  </div>
                  <div className="text-xs">
                    <span className="font-medium text-gray-500">Admission No: </span>
                    <span className="font-semibold text-gray-900">{data.student.admissionNo}</span>
                  </div>
                  <div className="text-xs">
                    <span className="font-medium text-gray-500">Date of Birth: </span>
                    <span className="font-semibold text-gray-900">
                      {new Date(data.student.dateOfBirth).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="text-xs">
                    <span className="font-medium text-gray-500">Gender: </span>
                    <span className="font-semibold text-gray-900">{data.student.gender}</span>
                  </div>
                  {data.student.bloodGroup && (
                    <div className="text-xs">
                      <span className="font-medium text-gray-500">Blood Group: </span>
                      <span className="font-semibold text-gray-900">{data.student.bloodGroup}</span>
                    </div>
                  )}
                  {data.parent && (
                    <div className="text-xs">
                      <span className="font-medium text-gray-500">Parent/Guardian: </span>
                      <span className="font-semibold text-gray-900">{data.parent.name}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Subject-wise Marks Table */}
              <table className="mb-5 w-full border-collapse">
                <thead>
                  <tr>
                    <th className="w-10 rounded-tl-lg bg-emerald-600 py-2.5 pl-3.5 text-left text-[11px] font-semibold uppercase tracking-wide text-white">
                      #
                    </th>
                    <th className="bg-emerald-600 py-2.5 text-left pl-3 text-[11px] font-semibold uppercase tracking-wide text-white">
                      Subject
                    </th>
                    <th className="w-20 bg-emerald-600 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-white">
                      Max Marks
                    </th>
                    <th className="w-24 bg-emerald-600 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-white">
                      Obtained
                    </th>
                    <th className="w-16 bg-emerald-600 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-white">
                      Grade
                    </th>
                    <th className="w-28 rounded-tr-lg bg-emerald-600 py-2.5 pr-3.5 text-left text-[11px] font-semibold uppercase tracking-wide text-white">
                      Remarks
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.subjects.map((s, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="border-b border-gray-200 py-2 pl-3.5 text-xs text-gray-600">{i + 1}</td>
                      <td className="border-b border-gray-200 py-2 pl-3 text-xs font-semibold text-gray-900">{s.name}</td>
                      <td className="border-b border-gray-200 py-2 text-center text-xs text-gray-600">{s.maxMarks}</td>
                      <td className="border-b border-gray-200 py-2 text-center text-xs font-bold text-gray-900">{s.marksObtained}</td>
                      <td className="border-b border-gray-200 py-2 text-center">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white ${getGradeColor(s.grade)}`}>
                          {s.grade}
                        </span>
                      </td>
                      <td className="border-b border-gray-200 py-2 pr-3.5 text-xs text-gray-500">{s.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Summary Section */}
              <div className="mb-5 grid grid-cols-4 gap-3">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-center">
                  <div className="text-xl font-extrabold text-gray-900">
                    {data.totalMarks}/{data.subjects.reduce((sum, s) => sum + s.maxMarks, 0)}
                  </div>
                  <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-gray-500">
                    Total Marks
                  </div>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 text-center">
                  <div className="text-xl font-extrabold text-gray-900">{data.percentage}%</div>
                  <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-gray-500">
                    Percentage
                  </div>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-center">
                  <div className="text-xl font-extrabold text-emerald-700">{data.grade}</div>
                  <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-gray-500">
                    Overall Grade
                  </div>
                </div>
                <div className="rounded-lg border border-sky-200 bg-sky-50/50 p-3 text-center">
                  <div className="text-xl font-extrabold text-gray-900">{data.attendancePercentage}%</div>
                  <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-gray-500">
                    Attendance ({data.attendancePresent}/{data.attendanceTotal})
                  </div>
                </div>
              </div>

              {/* Grade Scale Reference */}
              <div className="mb-6 rounded-lg border border-gray-200 p-4">
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-gray-700">
                  Grading Scale Reference
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'A+ : 90-100%', color: 'bg-emerald-500' },
                    { label: 'A : 80-89%', color: 'bg-emerald-400' },
                    { label: 'B+ : 70-79%', color: 'bg-amber-500' },
                    { label: 'B : 60-69%', color: 'bg-amber-400' },
                    { label: 'C : 50-59%', color: 'bg-orange-500' },
                    { label: 'D : 40-49%', color: 'bg-red-400' },
                    { label: 'F : Below 40%', color: 'bg-red-500' },
                  ].map((g) => (
                    <span key={g.label} className="flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] text-gray-700">
                      <span className={`inline-block h-2 w-2 rounded-full ${g.color}`} />
                      {g.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Signature Section */}
              <div className="mt-8 flex justify-between border-t border-gray-100 pt-8">
                <div className="w-44 text-center">
                  <div className="mb-5 mt-10 border-t border-gray-400" />
                  <div className="text-[11px] font-semibold text-gray-700">Class Teacher</div>
                </div>
                <div className="w-44 text-center">
                  <div className="mb-5 mt-10 border-t border-gray-400" />
                  <div className="text-[11px] font-semibold text-gray-700">Parent/Guardian</div>
                </div>
                <div className="w-44 text-center">
                  <div className="mb-5 mt-10 border-t border-gray-400" />
                  <div className="text-[11px] font-semibold text-gray-700">Principal</div>
                </div>
              </div>

              {/* Date */}
              <div className="mt-5 text-right text-[11px] text-gray-500">
                Date: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>

          {/* Print-specific Styles */}
          <style jsx global>{`
            @media print {
              /* Hide everything except the print content */
              header, aside, nav, footer,
              .print\\:hidden,
              [data-radix-popper-content-wrapper],
              [role="dialog"],
              .fixed.bottom-0 {
                display: none !important;
              }

              /* Remove padding/margins from print view */
              body {
                margin: 0;
                padding: 0;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                background: white !important;
              }

              /* Page setup */
              @page {
                size: A4;
                margin: 15mm 15mm 20mm 15mm;
              }

              /* Remove shadows and backgrounds for print */
              .shadow-sm, .shadow-md, .shadow-lg {
                box-shadow: none !important;
              }

              /* Ensure the print overlay takes full page */
              .fixed.inset-0 {
                position: static !important;
                inset: auto !important;
                z-index: auto !important;
                background: white !important;
              }

              .report-card-print {
                max-width: none !important;
              }

              /* Ensure table borders print properly */
              table {
                border-collapse: collapse !important;
              }

              th, td {
                border-color: #e5e7eb !important;
              }
            }
          `}</style>
        </div>
      )}
    </>
  );
}
