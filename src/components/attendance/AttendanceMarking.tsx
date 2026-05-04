'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiFetch, apiPost } from '@/lib/api';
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
import { Input } from '@/components/ui/input';
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Save,
  Users,
  History,
  BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';

interface ClassItem {
  id: string;
  name: string;
  section: string;
}

interface StudentAttendanceItem {
  id: string;
  name: string;
  rollNumber: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
}

export default function AttendanceMarking() {
  const { user } = useStore();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState<StudentAttendanceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchClasses = useCallback(async () => {
    try {
      const data = await apiFetch<ClassItem[]>('/api/classes');
      setClasses(data);
    } catch {
      setClasses([
        { id: 'c1', name: 'Class 10', section: 'A' },
        { id: 'c2', name: 'Class 9', section: 'B' },
        { id: 'c3', name: 'Class 8', section: 'A' },
        { id: 'c4', name: 'Class 7', section: 'A' },
      ]);
    }
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const fetchStudents = useCallback(async () => {
    if (!selectedClass) return;
    setLoading(true);
    try {
      const data = await apiFetch<{ classId: string; className: string; date: string; students: Array<{ studentId: string; name: string; rollNumber: string; status: 'PRESENT' | 'ABSENT' | 'LATE' }> }>(`/api/attendance?classId=${selectedClass}&date=${date}`);
      // Map API response (studentId) to component interface (id)
      setStudents(data.students.map((s) => ({ id: s.studentId, name: s.name, rollNumber: s.rollNumber, status: s.status })));
    } catch {
      setStudents([
        { id: '1', name: 'Aarav Kumar', rollNumber: '01', status: 'PRESENT' },
        { id: '2', name: 'Priya Sharma', rollNumber: '02', status: 'PRESENT' },
        { id: '3', name: 'Rohan Patel', rollNumber: '03', status: 'ABSENT' },
        { id: '4', name: 'Ananya Singh', rollNumber: '04', status: 'PRESENT' },
        { id: '5', name: 'Vikram Reddy', rollNumber: '05', status: 'LATE' },
        { id: '6', name: 'Meera Joshi', rollNumber: '06', status: 'PRESENT' },
        { id: '7', name: 'Arjun Das', rollNumber: '07', status: 'PRESENT' },
        { id: '8', name: 'Kavya Nair', rollNumber: '08', status: 'ABSENT' },
      ]);
    } finally {
      setLoading(false);
    }
  }, [selectedClass, date]);

  useEffect(() => {
    if (selectedClass) fetchStudents();
  }, [selectedClass, date, fetchStudents]);

  const toggleStatus = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const order: Array<'PRESENT' | 'ABSENT' | 'LATE'> = ['PRESENT', 'ABSENT', 'LATE'];
        const idx = order.indexOf(s.status);
        return { ...s, status: order[(idx + 1) % 3] };
      })
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiPost('/api/attendance', {
        classId: selectedClass,
        date,
        records: students.map((s) => ({ studentId: s.id, status: s.status })),
      });
      toast.success('Attendance saved successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const presentCount = students.filter((s) => s.status === 'PRESENT').length;
  const absentCount = students.filter((s) => s.status === 'ABSENT').length;
  const lateCount = students.filter((s) => s.status === 'LATE').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Attendance</h1>
          <p className="text-sm text-gray-500 mt-0.5">Mark daily attendance</p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'TEACHER') && (
          <Button onClick={() => useStore.getState().navigate('attendance-summary')} variant="outline" size="sm" className="text-emerald-600">
            <BarChart3 className="h-4 w-4 mr-1" /> Summary
          </Button>
        )}
      </div>

      <Tabs defaultValue="marking">
        <TabsList>
          <TabsTrigger value="marking"><ClipboardCheck className="h-4 w-4 mr-1" /> Mark</TabsTrigger>
          <TabsTrigger value="history"><History className="h-4 w-4 mr-1" /> History</TabsTrigger>
        </TabsList>

        <TabsContent value="marking">
          {/* Class & Date Selector */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Select Class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}-{c.section}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full sm:w-auto"
            />
          </div>

          {selectedClass && !loading && students.length > 0 && (
            <div className="flex gap-3 mb-4">
              <Badge className="bg-emerald-100 text-emerald-700 border-0">Present: {presentCount}</Badge>
              <Badge className="bg-red-100 text-red-700 border-0">Absent: {absentCount}</Badge>
              <Badge className="bg-amber-100 text-amber-700 border-0">Late: {lateCount}</Badge>
            </div>
          )}

          {/* Student List */}
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : !selectedClass ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center">
                <ClipboardCheck className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">Select a class to begin</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {students.map((student) => (
                <Card key={student.id} className="border-0 shadow-sm">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span className="text-xs font-mono text-gray-400 w-6 text-center shrink-0">
                          {student.rollNumber}
                        </span>
                        <span className="text-sm font-medium text-gray-900 truncate">{student.name}</span>
                      </div>
                      <button
                        onClick={() => toggleStatus(student.id)}
                        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all shrink-0 ${
                          student.status === 'PRESENT'
                            ? 'bg-emerald-100 text-emerald-700'
                            : student.status === 'ABSENT'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {student.status === 'PRESENT' && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {student.status === 'ABSENT' && <XCircle className="h-3.5 w-3.5" />}
                        {student.status === 'LATE' && <Clock className="h-3.5 w-3.5" />}
                        {student.status}
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Save Button */}
          {selectedClass && !loading && students.length > 0 && (
            <Button
              onClick={handleSave}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white mt-4"
              disabled={saving}
            >
              {saving ? 'Saving...' : <><Save className="h-4 w-4 mr-1" /> Save Attendance</>}
            </Button>
          )}
        </TabsContent>

        <TabsContent value="history">
          <AttendanceHistory />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Embedded History sub-component
function AttendanceHistory() {
  const { selectedClassId, setSelectedClass } = useStore();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [history, setHistory] = useState<Array<{ date: string; present: number; absent: number; total: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [classData, historyData] = await Promise.all([
          apiFetch<ClassItem[]>('/api/classes'),
          apiFetch<any>('/api/attendance/history'),
        ]);
        setClasses(classData);
        setHistory(historyData.records || []);
      } catch {
        setClasses([
          { id: 'c1', name: 'Class 10', section: 'A' },
          { id: 'c2', name: 'Class 9', section: 'B' },
        ]);
        setHistory([
          { date: '2025-06-03', present: 28, absent: 2, total: 30 },
          { date: '2025-06-02', present: 27, absent: 3, total: 30 },
          { date: '2025-05-30', present: 29, absent: 1, total: 30 },
          { date: '2025-05-29', present: 26, absent: 4, total: 30 },
          { date: '2025-05-28', present: 30, absent: 0, total: 30 },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="pt-4">
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
          </div>
        ) : history.length > 0 ? (
          <div className="space-y-2">
            {history.map((h, idx) => {
              const percent = Math.round((h.present / h.total) * 100);
              return (
                <div key={idx} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(h.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-emerald-600 font-medium">{h.present} present</span>
                    <span className="text-xs text-red-500 font-medium">{h.absent} absent</span>
                    <Badge className={`border-0 text-xs font-bold ${percent >= 90 ? 'bg-emerald-100 text-emerald-700' : percent >= 75 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                      {percent}%
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-6">No attendance history found</p>
        )}
      </CardContent>
    </Card>
  );
}
