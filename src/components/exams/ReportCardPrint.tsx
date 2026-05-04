'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Button } from '@/components/ui/button';
import { Loader2, Printer } from 'lucide-react';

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
  subjects: Array<{
    name: string;
    code: string;
    marksObtained: number;
    maxMarks: number;
    grade: string;
    remarks: string;
  }>;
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
  if (grade === 'A+' || grade === 'A') return '#059669';
  if (grade === 'B+' || grade === 'B') return '#d97706';
  if (grade === 'C') return '#ea580c';
  return '#dc2626';
}

function generatePrintHTML(data: ReportCardApiData): string {
  const gradeColor = getGradeColor(data.grade);
  const formattedDOB = new Date(data.dateOfBirth).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const todayDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Report Card - ${data.student.name}</title>
  <style>
    @page {
      size: A4;
      margin: 15mm 15mm 20mm 15mm;
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #1f2937;
      background: white;
      line-height: 1.5;
    }
    .report-card {
      max-width: 210mm;
      margin: 0 auto;
      padding: 0;
    }

    /* School Header */
    .school-header {
      text-align: center;
      padding-bottom: 16px;
      border-bottom: 3px double #059669;
      margin-bottom: 20px;
    }
    .school-logo {
      width: 70px;
      height: 70px;
      background: linear-gradient(135deg, #059669, #0d9488);
      border-radius: 50%;
      margin: 0 auto 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .school-logo svg {
      width: 36px;
      height: 36px;
      fill: white;
    }
    .school-name {
      font-size: 22px;
      font-weight: 800;
      color: #065f46;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    .school-address {
      font-size: 11px;
      color: #6b7280;
      margin-top: 2px;
    }
    .school-phone {
      font-size: 11px;
      color: #6b7280;
    }
    .report-title {
      font-size: 16px;
      font-weight: 700;
      color: #059669;
      margin-top: 10px;
      text-transform: uppercase;
      letter-spacing: 2px;
    }
    .academic-year {
      font-size: 11px;
      color: #6b7280;
      margin-top: 2px;
    }

    /* Student Info */
    .student-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px 24px;
      background: #f0fdf4;
      border-radius: 8px;
      padding: 14px 18px;
      margin-bottom: 20px;
      border: 1px solid #bbf7d0;
    }
    .info-item {
      font-size: 12px;
    }
    .info-label {
      color: #6b7280;
      font-weight: 500;
    }
    .info-value {
      color: #111827;
      font-weight: 600;
    }

    /* Marks Table */
    .marks-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    .marks-table thead th {
      background: #059669;
      color: white;
      padding: 10px 8px;
      font-size: 11px;
      font-weight: 600;
      text-align: center;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .marks-table thead th:first-child {
      border-radius: 6px 0 0 0;
      text-align: left;
      padding-left: 14px;
    }
    .marks-table thead th:last-child {
      border-radius: 0 6px 0 0;
    }
    .marks-table tbody td {
      padding: 9px 8px;
      font-size: 12px;
      text-align: center;
      border-bottom: 1px solid #e5e7eb;
    }
    .marks-table tbody td:first-child {
      text-align: left;
      padding-left: 14px;
      font-weight: 600;
    }
    .marks-table tbody tr:nth-child(even) {
      background: #f9fafb;
    }
    .marks-table tbody tr:last-child td {
      border-bottom: none;
    }
    .grade-badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 12px;
      font-weight: 700;
      font-size: 11px;
      color: white;
    }

    /* Summary */
    .summary-section {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1fr;
      gap: 12px;
      margin-bottom: 20px;
    }
    .summary-card {
      text-align: center;
      padding: 12px 8px;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }
    .summary-card.total {
      background: #f0fdf4;
      border-color: #bbf7d0;
    }
    .summary-card.percentage {
      background: #fef3c7;
      border-color: #fde68a;
    }
    .summary-card.grade {
      background: ${gradeColor}15;
      border-color: ${gradeColor}40;
    }
    .summary-card.attendance {
      background: #f0f9ff;
      border-color: #bae6fd;
    }
    .summary-value {
      font-size: 22px;
      font-weight: 800;
      color: #111827;
    }
    .summary-card.grade .summary-value {
      color: ${gradeColor};
    }
    .summary-label {
      font-size: 9px;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-top: 2px;
      font-weight: 600;
    }

    /* Grade Scale */
    .grade-scale {
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 14px 18px;
      margin-bottom: 24px;
    }
    .grade-scale-title {
      font-size: 12px;
      font-weight: 700;
      color: #374151;
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .grade-scale-table {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .grade-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      padding: 3px 10px;
      background: #f3f4f6;
      border-radius: 20px;
    }
    .grade-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    /* Signature Section */
    .signature-section {
      display: flex;
      justify-content: space-between;
      padding-top: 30px;
      margin-top: 20px;
    }
    .signature-block {
      text-align: center;
      width: 200px;
    }
    .signature-line {
      border-top: 1px solid #374151;
      margin-bottom: 6px;
      margin-top: 40px;
    }
    .signature-label {
      font-size: 11px;
      color: #374151;
      font-weight: 600;
    }

    /* Print button - hidden in print */
    .print-btn-container {
      text-align: center;
      margin-bottom: 20px;
      padding: 10px;
    }
    @media print {
      .print-btn-container {
        display: none !important;
      }
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .report-card {
        max-width: none;
      }
    }
  </style>
</head>
<body>
  <div class="report-card">
    <div class="print-btn-container">
      <button onclick="window.print()" style="
        background: linear-gradient(135deg, #059669, #0d9488);
        color: white;
        border: none;
        padding: 12px 32px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 2px 8px rgba(5, 150, 105, 0.3);
      ">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
        Print Report Card
      </button>
    </div>

    <!-- School Header -->
    <div class="school-header">
      <div class="school-logo">
        <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 6 3 6 3s3 0 6-3v-5"/></svg>
      </div>
      <div class="school-name">${data.schoolName}</div>
      <div class="school-address">${data.schoolAddress}</div>
      <div class="school-phone">${data.schoolPhone}</div>
      <div class="report-title">Academic Report Card</div>
      <div class="academic-year">Academic Year: ${data.academicYear} | Examination: ${data.examName}</div>
    </div>

    <!-- Student Information -->
    <div class="student-info">
      <div class="info-item">
        <span class="info-label">Student Name: </span>
        <span class="info-value">${data.student.name}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Class & Section: </span>
        <span class="info-value">${data.class.name} - ${data.class.section}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Roll Number: </span>
        <span class="info-value">${data.student.rollNumber}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Admission No: </span>
        <span class="info-value">${data.student.admissionNo}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Date of Birth: </span>
        <span class="info-value">${formattedDOB}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Gender: </span>
        <span class="info-value">${data.student.gender}</span>
      </div>
      ${data.student.bloodGroup ? `<div class="info-item"><span class="info-label">Blood Group: </span><span class="info-value">${data.student.bloodGroup}</span></div>` : ''}
      ${data.parent ? `<div class="info-item"><span class="info-label">Parent/Guardian: </span><span class="info-value">${data.parent.name}</span></div>` : ''}
    </div>

    <!-- Subject-wise Marks Table -->
    <table class="marks-table">
      <thead>
        <tr>
          <th style="width: 40px;">Sl No</th>
          <th style="text-align: left;">Subject</th>
          <th style="width: 80px;">Max Marks</th>
          <th style="width: 100px;">Marks Obtained</th>
          <th style="width: 70px;">Grade</th>
          <th style="text-align: left; padding-right: 14px;">Remarks</th>
        </tr>
      </thead>
      <tbody>
        ${data.subjects.map((s, i) => {
          const gc = getGradeColor(s.grade);
          return `
            <tr>
              <td>${i + 1}</td>
              <td style="text-align: left; padding-left: 14px;">${s.name}</td>
              <td>${s.maxMarks}</td>
              <td style="font-weight: 700;">${s.marksObtained}</td>
              <td><span class="grade-badge" style="background: ${gc};">${s.grade}</span></td>
              <td style="text-align: left; padding-right: 14px; color: #6b7280;">${s.remarks}</td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>

    <!-- Summary -->
    <div class="summary-section">
      <div class="summary-card total">
        <div class="summary-value">${data.totalMarks}/${data.subjects.reduce((s, sub) => s + sub.maxMarks, 0)}</div>
        <div class="summary-label">Total Marks</div>
      </div>
      <div class="summary-card percentage">
        <div class="summary-value">${data.percentage}%</div>
        <div class="summary-label">Percentage</div>
      </div>
      <div class="summary-card grade">
        <div class="summary-value">${data.grade}</div>
        <div class="summary-label">Overall Grade</div>
      </div>
      <div class="summary-card attendance">
        <div class="summary-value">${data.attendancePercentage}%</div>
        <div class="summary-label">Attendance (${data.attendancePresent}/${data.attendanceTotal})</div>
      </div>
    </div>

    <!-- Grade Scale Reference -->
    <div class="grade-scale">
      <div class="grade-scale-title">Grading Scale Reference</div>
      <div class="grade-scale-table">
        <div class="grade-item"><div class="grade-dot" style="background: #059669;"></div> A+ : 90-100%</div>
        <div class="grade-item"><div class="grade-dot" style="background: #10b981;"></div> A : 80-89%</div>
        <div class="grade-item"><div class="grade-dot" style="background: #d97706;"></div> B+ : 70-79%</div>
        <div class="grade-item"><div class="grade-dot" style="background: #f59e0b;"></div> B : 60-69%</div>
        <div class="grade-item"><div class="grade-dot" style="background: #ea580c;"></div> C : 50-59%</div>
        <div class="grade-item"><div class="grade-dot" style="background: #ef4444;"></div> D : 40-49%</div>
        <div class="grade-item"><div class="grade-dot" style="background: #dc2626;"></div> F : Below 40%</div>
      </div>
    </div>

    <!-- Signatures -->
    <div class="signature-section">
      <div class="signature-block">
        <div class="signature-line"></div>
        <div class="signature-label">Class Teacher</div>
      </div>
      <div class="signature-block">
        <div class="signature-line"></div>
        <div class="signature-label">Parent/Guardian</div>
      </div>
      <div class="signature-block">
        <div class="signature-line"></div>
        <div class="signature-label">Principal</div>
      </div>
    </div>

    <!-- Date -->
    <div style="text-align: right; font-size: 11px; color: #6b7280; margin-top: 20px;">
      Date: ${todayDate}
    </div>
  </div>
</body>
</html>`;
}

export default function ReportCardPrint() {
  const { user, selectedExamId, selectedStudentId } = useStore();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ReportCardApiData | null>(null);

  const handlePrint = async () => {
    setLoading(true);
    try {
      // Get student ID - from selection or from own profile
      let studentId = selectedStudentId;

      // If no student selected and user is a student, use their own profile
      if (!studentId && user?.role === 'STUDENT') {
        const me = await apiFetch<{ id?: string; studentProfile?: { id: string } }>('/api/auth/me');
        studentId = me.studentProfile?.id || me.id;
      }

      // If still no student ID, try fetching from the report-card API with '1' as fallback
      if (!studentId) {
        studentId = '1'; // fallback
      }

      const examParam = selectedExamId ? `?examId=${selectedExamId}` : '';
      const reportData = await apiFetch<ReportCardApiData>(`/api/report-card/${studentId}${examParam}`);
      setData(reportData);

      const html = generatePrintHTML(reportData);

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
      }
    } catch (err) {
      console.error('Failed to generate report card:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handlePrint}
      disabled={loading}
      className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-sm"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
      ) : (
        <Printer className="h-4 w-4 mr-1.5" />
      )}
      {loading ? 'Generating...' : 'Print Report Card'}
    </Button>
  );
}
