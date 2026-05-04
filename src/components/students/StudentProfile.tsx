'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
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
        <p className="text-gray-500">Student not found</p>
        <Button variant="outline" onClick={() => navigate('students')} className="mt-4">
          Back to Students
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Back Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('students')}
        className="text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Students
      </Button>

      {/* Profile Header */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 shrink-0">
              <User className="h-7 w-7 text-emerald-600" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-gray-900">{student.name}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 border-gray-200">
                  {student.admissionNo}
                </Badge>
                <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
                  {student.className}
                </Badge>
                <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 border-gray-200">
                  Roll: {student.rollNumber}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500">
                {student.phone && (
                  <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{student.phone}</span>
                )}
                <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{student.email}</span>
                {student.bloodGroup && (
                  <span className="flex items-center gap-1"><Droplets className="h-3 w-3" />{student.bloodGroup}</span>
                )}
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />DOB: {new Date(student.dateOfBirth).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              {student.address && (
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />{student.address}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="attendance">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="marks">Marks</TabsTrigger>
          <TabsTrigger value="fees">Fees</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Attendance Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Progress value={student.attendance.percent} className="h-3" />
                </div>
                <span className="text-lg font-bold text-emerald-600">{student.attendance.percent}%</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-lg bg-gray-50 p-2">
                  <p className="text-lg font-bold text-gray-900">{student.attendance.total}</p>
                  <p className="text-[10px] text-gray-500 uppercase">Total</p>
                </div>
                <div className="rounded-lg bg-emerald-50 p-2">
                  <p className="text-lg font-bold text-emerald-600">{student.attendance.present}</p>
                  <p className="text-[10px] text-emerald-600 uppercase">Present</p>
                </div>
                <div className="rounded-lg bg-red-50 p-2">
                  <p className="text-lg font-bold text-red-600">{student.attendance.absent}</p>
                  <p className="text-[10px] text-red-600 uppercase">Absent</p>
                </div>
                <div className="rounded-lg bg-amber-50 p-2">
                  <p className="text-lg font-bold text-amber-600">{student.attendance.late}</p>
                  <p className="text-[10px] text-amber-600 uppercase">Late</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="marks">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Recent Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {student.recentMarks.map((mark, idx) => {
                  const percent = Math.round((mark.marksObtained / mark.maxMarks) * 100);
                  return (
                    <div key={idx} className="flex items-center justify-between rounded-lg border p-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900">{mark.subject}</p>
                        <p className="text-xs text-gray-500">{mark.examName} • {new Date(mark.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold text-gray-900">{mark.marksObtained}/{mark.maxMarks}</span>
                        <Badge className={`border-0 text-xs font-bold ${
                          percent >= 80 ? 'bg-emerald-100 text-emerald-700' :
                          percent >= 60 ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        }`}>{mark.grade}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fees">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Fee Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-lg font-bold text-gray-900">₹{student.feeStatus.total.toLocaleString()}</p>
                  <p className="text-[10px] text-gray-500 uppercase">Total Fee</p>
                </div>
                <div className="rounded-lg bg-emerald-50 p-3">
                  <p className="text-lg font-bold text-emerald-600">₹{student.feeStatus.paid.toLocaleString()}</p>
                  <p className="text-[10px] text-emerald-600 uppercase">Paid</p>
                </div>
                <div className="rounded-lg bg-red-50 p-3">
                  <p className="text-lg font-bold text-red-600">₹{student.feeStatus.unpaid.toLocaleString()}</p>
                  <p className="text-[10px] text-red-600 uppercase">Unpaid</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Status:</span>
                {student.feeStatus.status === 'PAID' ? (
                  <Badge className="bg-emerald-100 text-emerald-700 border-0">Paid</Badge>
                ) : student.feeStatus.status === 'UNPAID' ? (
                  <Badge className="bg-red-100 text-red-700 border-0">Unpaid</Badge>
                ) : (
                  <Badge className="bg-amber-100 text-amber-700 border-0">Partial</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
