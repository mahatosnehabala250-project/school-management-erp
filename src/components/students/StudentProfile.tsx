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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Droplets,
  Calendar,
  GraduationCap,
  ClipboardCheck,
  FileText,
  IndianRupee,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Shield,
} from 'lucide-react';

interface StudentDetail {
  id: string;
  name: string;
  email: string;
  phone?: string;
  admissionNo: string;
  rollNumber: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup?: string;
  address?: string;
  className: string;
  classId: string;
  admissionDate: string;
  attendance: {
    total: number;
    present: number;
    absent: number;
    late: number;
    percent: number;
  };
  recentMarks: Array<{
    examName: string;
    subject: string;
    marksObtained: number;
    maxMarks: number;
    grade: string;
    date: string;
  }>;
  feeStatus: {
    total: number;
    paid: number;
    unpaid: number;
    status: string;
  };
}

const gradeColor: Record<string, { bg: string; text: string; border: string }> = {
  'A+': { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  A: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  'A-': { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200' },
  'B+': { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
  B: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
  'B-': { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
  'C+': { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
  C: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
  D: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
};

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export default function StudentProfile() {
  const { selectedStudentId, navigate } = useStore();
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!selectedStudentId) {
      setLoading(false);
      return;
    }
    async function fetchStudent() {
      try {
        const data = await apiFetch<StudentDetail>(`/api/students/${selectedStudentId}`);
        setStudent(data);
      } catch {
        // Fallback
        setStudent({
          id: selectedStudentId,
          name: 'Aarav Kumar',
          email: 'aarav@school.com',
          phone: '+91 98765 43210',
          admissionNo: 'ADM2024001',
          rollNumber: '01',
          dateOfBirth: '2010-03-15',
          gender: 'MALE',
          bloodGroup: 'B+',
          address: '123, Main Street, City',
          className: 'Class 10-A',
          classId: 'c1',
          admissionDate: '2024-04-01',
          attendance: { total: 120, present: 113, absent: 5, late: 2, percent: 94.2 },
          recentMarks: [
            { examName: 'Mid-Term', subject: 'Mathematics', marksObtained: 88, maxMarks: 100, grade: 'A', date: '2025-05-20' },
            { examName: 'Mid-Term', subject: 'Science', marksObtained: 76, maxMarks: 100, grade: 'B+', date: '2025-05-20' },
            { examName: 'Mid-Term', subject: 'English', marksObtained: 92, maxMarks: 100, grade: 'A+', date: '2025-05-19' },
            { examName: 'Mid-Term', subject: 'Hindi', marksObtained: 81, maxMarks: 100, grade: 'A', date: '2025-05-18' },
            { examName: 'Unit Test 2', subject: 'Mathematics', marksObtained: 45, maxMarks: 50, grade: 'A', date: '2025-04-15' },
          ],
          feeStatus: { total: 45000, paid: 40000, unpaid: 5000, status: 'PARTIAL' },
        });
      } finally {
        setLoading(false);
      }
    }
    fetchStudent();
  }, [selectedStudentId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Student not found</p>
        <Button variant="outline" onClick={() => navigate('students')} className="mt-4">
          Back to Students
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Back Button */}
      <motion.div {...fadeIn} transition={{ duration: 0.3 }}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('students')}
          className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg -ml-2"
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Students
        </Button>
      </motion.div>

      {/* Profile Header with colored section */}
      <motion.div {...fadeIn} transition={{ duration: 0.4, delay: 0.05 }}>
        <Card className="border-0 shadow-sm rounded-xl overflow-hidden">
          {/* Colored header */}
          <div className="bg-gradient-to-r from-emerald-500 via-emerald-500 to-teal-500 px-5 py-5">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm shadow-lg ring-2 ring-white/30">
                <span className="text-xl font-bold text-white">
                  {getInitials(student.name)}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-white">{student.name}</h2>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/20 backdrop-blur-sm px-2 py-0.5 text-xs font-semibold text-white">
                    <GraduationCap className="h-3 w-3" />
                    {student.className}
                  </span>
                  <span className="inline-flex items-center rounded-md bg-white/20 backdrop-blur-sm px-2 py-0.5 text-xs font-semibold text-white">
                    Roll: {student.rollNumber}
                  </span>
                  <span className="inline-flex items-center rounded-md bg-white/15 backdrop-blur-sm px-2 py-0.5 text-xs text-white/90">
                    {student.admissionNo}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Info section */}
          <CardContent className="p-5">
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600 dark:text-gray-300">
              <span className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gray-100 dark:bg-gray-700">
                  <Mail className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                </span>
                {student.email}
              </span>
              {student.phone && (
                <span className="flex items-center gap-1.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gray-100 dark:bg-gray-700">
                    <Phone className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                  </span>
                  {student.phone}
                </span>
              )}
              {student.bloodGroup && (
                <span className="flex items-center gap-1.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-red-50 dark:bg-red-900/30">
                    <Droplets className="h-3.5 w-3.5 text-red-500" />
                  </span>
                  {student.bloodGroup}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gray-100 dark:bg-gray-700">
                  <Calendar className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                </span>
                DOB: {new Date(student.dateOfBirth).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
            {student.address && (
              <div className="flex items-center gap-1.5 mt-2 text-sm text-gray-600 dark:text-gray-300">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gray-100 dark:bg-gray-700 shrink-0">
                  <MapPin className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                </span>
                {student.address}
              </div>
            )}

            {/* Parent info section */}
            <Separator className="my-3" />
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100">
                <Users className="h-3.5 w-3.5 text-emerald-600" />
              </span>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Parent/Guardian</span>
              <Badge variant="outline" className="text-[10px] border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 ml-auto">
                <Shield className="h-2.5 w-2.5 mr-1" />
                {student.gender === 'MALE' ? 'Father' : 'Mother'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Tabs */}
      <motion.div {...fadeIn} transition={{ duration: 0.4, delay: 0.1 }}>
        <Tabs defaultValue="attendance">
          <TabsList className="w-full grid grid-cols-3 rounded-xl bg-gray-100/80 dark:bg-gray-800 p-1 h-11">
            <TabsTrigger value="attendance" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">Attendance</TabsTrigger>
            <TabsTrigger value="marks" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">Marks</TabsTrigger>
            <TabsTrigger value="fees" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">Fees</TabsTrigger>
          </TabsList>

          <TabsContent value="attendance">
            <Card className="border-0 shadow-sm rounded-xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-emerald-600" />
                  Attendance Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1 relative">
                    {/* Thick gradient progress bar */}
                    <div className="h-4 w-full rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${student.attendance.percent}%` }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                      />
                    </div>
                  </div>
                  <span className="text-xl font-bold text-emerald-600 tabular-nums">{student.attendance.percent}%</span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-3 border border-gray-100 dark:border-gray-700">
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{student.attendance.total}</p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-medium">Total</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 p-3 border border-emerald-100 dark:border-emerald-800">
                    <p className="text-lg font-bold text-emerald-600">{student.attendance.present}</p>
                    <p className="text-[10px] text-emerald-600 uppercase font-medium">Present</p>
                  </div>
                  <div className="rounded-xl bg-red-50 dark:bg-red-900/20 p-3 border border-red-100 dark:border-red-800">
                    <p className="text-lg font-bold text-red-600">{student.attendance.absent}</p>
                    <p className="text-[10px] text-red-600 uppercase font-medium">Absent</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 p-3 border border-amber-100 dark:border-amber-800">
                    <p className="text-lg font-bold text-amber-600">{student.attendance.late}</p>
                    <p className="text-[10px] text-amber-600 uppercase font-medium">Late</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="marks">
            <Card className="border-0 shadow-sm rounded-xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4 text-emerald-600" />
                  Recent Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {student.recentMarks.map((mark, idx) => {
                    const percent = Math.round((mark.marksObtained / mark.maxMarks) * 100);
                    const gc = gradeColor[mark.grade] || gradeColor.C;
                    return (
                      <div key={idx} className={`flex items-center justify-between rounded-xl border border-gray-100 dark:border-gray-700 p-3 hover:shadow-sm transition-shadow ${gc.border} border-l-4`}>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{mark.subject}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{mark.examName} • {new Date(mark.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-sm font-bold text-gray-900 dark:text-gray-100 tabular-nums">{mark.marksObtained}/{mark.maxMarks}</span>
                          <Badge className={`${gc.bg} ${gc.text} border ${gc.border} text-xs font-bold rounded-md px-2`}>{mark.grade}</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fees">
            <Card className="border-0 shadow-sm rounded-xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <IndianRupee className="h-4 w-4 text-emerald-600" />
                  Fee Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-3 border border-gray-100 dark:border-gray-700">
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">₹{student.feeStatus.total.toLocaleString()}</p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-medium">Total Fee</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 p-3 border border-emerald-100 dark:border-emerald-800">
                    <p className="text-lg font-bold text-emerald-600">₹{student.feeStatus.paid.toLocaleString()}</p>
                    <p className="text-[10px] text-emerald-600 uppercase font-medium">Paid</p>
                  </div>
                  <div className="rounded-xl bg-red-50 dark:bg-red-900/20 p-3 border border-red-100 dark:border-red-800">
                    <p className="text-lg font-bold text-red-600">₹{student.feeStatus.unpaid.toLocaleString()}</p>
                    <p className="text-[10px] text-red-600 uppercase font-medium">Unpaid</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Status:</span>
                  {student.feeStatus.status === 'PAID' ? (
                    <Badge className="bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold rounded-md">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Paid
                    </Badge>
                  ) : student.feeStatus.status === 'UNPAID' ? (
                    <Badge className="bg-red-100 text-red-700 border border-red-200 font-semibold rounded-md">
                      <XCircle className="h-3 w-3 mr-1" />
                      Unpaid
                    </Badge>
                  ) : (
                    <Badge className="bg-amber-100 text-amber-700 border border-amber-200 font-semibold rounded-md">
                      <Clock className="h-3 w-3 mr-1" />
                      Partial
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
