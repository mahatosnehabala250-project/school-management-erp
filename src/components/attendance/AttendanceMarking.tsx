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
  CalendarDays,
  ClipboardList,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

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
  const total = students.length;

  const presentPct = total > 0 ? Math.round((presentCount / total) * 100) : 0;
  const absentPct = total > 0 ? Math.round((absentCount / total) * 100) : 0;
  const latePct = total > 0 ? Math.round((lateCount / total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        {...fadeInUp}
        transition={{ duration: 0.3 }}
      >
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Attendance</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Mark daily attendance</p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'TEACHER') && (
          <Button onClick={() => useStore.getState().navigate('attendance-summary')} variant="outline" size="sm" className="text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50">
            <BarChart3 className="h-4 w-4 mr-1" /> Summary
          </Button>
        )}
      </motion.div>

      <Tabs defaultValue="marking">
        <TabsList>
          <TabsTrigger value="marking"><ClipboardCheck className="h-4 w-4 mr-1" /> Mark</TabsTrigger>
          <TabsTrigger value="history"><History className="h-4 w-4 mr-1" /> History</TabsTrigger>
        </TabsList>

        <TabsContent value="marking">
          {/* Class & Date Selector */}
          <motion.div
            className="flex flex-col sm:flex-row gap-3 mb-4"
            {...fadeInUp}
            transition={{ duration: 0.3, delay: 0.08 }}
          >
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger className="flex-1 border-emerald-200">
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
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400 pointer-events-none" />
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full sm:w-auto pl-9 border-emerald-200 focus-visible:ring-emerald-400"
              />
            </div>
          </motion.div>

          {selectedClass && !loading && students.length > 0 && (
            <motion.div
              {...fadeInUp}
              transition={{ duration: 0.3, delay: 0.12 }}
            >
              {/* Attendance Progress Bar */}
              <Card className="border-0 shadow-sm rounded-xl mb-4 overflow-hidden">
                <CardContent className="p-4">
                  {/* Stacked Progress Bar */}
                  <div className="flex h-3 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 mb-3">
                    {presentPct > 0 && (
                      <motion.div
                        className="bg-gradient-to-r from-emerald-400 to-emerald-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${presentPct}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                      />
                    )}
                    {absentPct > 0 && (
                      <motion.div
                        className="bg-gradient-to-r from-red-400 to-red-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${absentPct}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
                      />
                    )}
                    {latePct > 0 && (
                      <motion.div
                        className="bg-gradient-to-r from-amber-400 to-amber-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${latePct}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
                      />
                    )}
                  </div>
                  {/* Stats Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Present</span>
                      <span className="text-xs font-bold text-emerald-600">{presentPct}%</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Absent</span>
                      <span className="text-xs font-bold text-red-600">{absentPct}%</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Late</span>
                      <span className="text-xs font-bold text-amber-600">{latePct}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Student List */}
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : !selectedClass ? (
            <motion.div
              {...fadeInUp}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Card className="border-0 shadow-sm rounded-xl">
                <CardContent className="py-16 text-center">
                  <div className="relative inline-flex items-center justify-center mb-4">
                    <div className="absolute h-24 w-24 rounded-full bg-emerald-50 dark:bg-emerald-950/30" />
                    <div className="absolute h-18 w-18 rounded-full bg-emerald-100/60 dark:bg-emerald-900/20" style={{ width: '72px', height: '72px' }} />
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                      <ClipboardList className="h-8 w-8 text-emerald-400 dark:text-emerald-500" />
                    </div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-semibold text-base">Select a class to begin</p>
                  <p className="text-gray-400 dark:text-gray-500 text-sm mt-1.5 max-w-xs mx-auto">Choose a class and date above to start marking attendance</p>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <div className="space-y-2">
              {students.map((student, idx) => {
                const isActivePresent = student.status === 'PRESENT';
                const isActiveAbsent = student.status === 'ABSENT';
                const isActiveLate = student.status === 'LATE';

                return (
                  <motion.div
                    key={student.id}
                    {...fadeInUp}
                    transition={{ duration: 0.3, delay: 0.06 * idx }}
                  >
                    <Card className="border-0 shadow-sm rounded-xl">
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className="text-xs font-mono text-gray-400 dark:text-gray-500 w-6 text-center shrink-0">
                              {student.rollNumber}
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{student.name}</span>
                          </div>
                          <button
                            onClick={() => toggleStatus(student.id)}
                            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 shrink-0 ${
                              isActivePresent
                                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 shadow-sm shadow-emerald-100 dark:shadow-emerald-900/30'
                                : isActiveAbsent
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 shadow-sm shadow-red-100 dark:shadow-red-900/30'
                                : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 shadow-sm shadow-amber-100 dark:shadow-amber-900/30'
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
                  </motion.div>
                );
              })}

              {/* Summary Row */}
              {students.length > 0 && (
                <motion.div
                  {...fadeInUp}
                  transition={{ duration: 0.3, delay: 0.06 * students.length }}
                >
                  <Card className="border-0 shadow-sm rounded-xl bg-gradient-to-r from-gray-50 to-gray-100/50 dark:from-gray-800 dark:to-gray-800/50">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Summary</span>
                        <div className="flex items-center gap-3">
                          <Badge className="bg-emerald-100 text-emerald-700 border-0 font-semibold">
                            <CheckCircle2 className="h-3 w-3 mr-1" /> {presentCount} Present
                          </Badge>
                          <Badge className="bg-red-100 text-red-700 border-0 font-semibold">
                            <XCircle className="h-3 w-3 mr-1" /> {absentCount} Absent
                          </Badge>
                          <Badge className="bg-amber-100 text-amber-700 border-0 font-semibold">
                            <Clock className="h-3 w-3 mr-1" /> {lateCount} Late
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </div>
          )}

          {/* Save Button */}
          {selectedClass && !loading && students.length > 0 && (
            <motion.div
              {...fadeInUp}
              transition={{ duration: 0.3, delay: 0.06 * (students.length + 1) }}
            >
              <Button
                onClick={handleSave}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white mt-4 shadow-lg shadow-emerald-200 transition-all duration-200"
                disabled={saving}
              >
                {saving ? 'Saving...' : <><Save className="h-4 w-4 mr-1" /> Save Attendance</>}
              </Button>
            </motion.div>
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
    <Card className="border-0 shadow-sm rounded-xl">
      <CardContent className="pt-4">
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
          </div>
        ) : history.length > 0 ? (
          <div className="space-y-2">
            {history.map((h, idx) => {
              const percent = Math.round((h.present / h.total) * 100);
              const presentWidth = Math.round((h.present / h.total) * 100);
              const absentWidth = Math.round((h.absent / h.total) * 100);
              return (
                <motion.div
                  key={idx}
                  {...fadeInUp}
                  transition={{ duration: 0.3, delay: 0.08 * idx }}
                  className="flex items-center justify-between rounded-xl border border-gray-100 dark:border-gray-700 p-3 bg-white dark:bg-gray-800 shadow-sm"
                >
                  <div className="min-w-0 flex-1 mr-3">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {new Date(h.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <div className="flex h-1.5 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 mt-1.5">
                      <div className="bg-emerald-400" style={{ width: `${presentWidth}%` }} />
                      <div className="bg-red-400" style={{ width: `${absentWidth}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-emerald-600 font-medium">{h.present}P</span>
                    <span className="text-xs text-red-500 font-medium">{h.absent}A</span>
                    <Badge className={`border-0 text-xs font-bold ${percent >= 90 ? 'bg-emerald-100 text-emerald-700' : percent >= 75 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                      {percent}%
                    </Badge>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">No attendance history found</p>
        )}
      </CardContent>
    </Card>
  );
}
