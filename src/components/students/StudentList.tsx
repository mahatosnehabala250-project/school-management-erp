'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import StudentForm from './StudentForm';
import {
  Search,
  UserPlus,
  Users,
  ChevronRight,
  GraduationCap,
  BookOpen,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

function getGenderColors(gender: string) {
  switch (gender) {
    case 'MALE':
      return { avatarBg: 'bg-emerald-100', avatarText: 'text-emerald-600' };
    case 'FEMALE':
      return { avatarBg: 'bg-rose-100', avatarText: 'text-rose-600' };
    default:
      return { avatarBg: 'bg-violet-100', avatarText: 'text-violet-600' };
  }
}

function getClassColor(className: string) {
  if (className.includes('10')) return 'bg-emerald-100 text-emerald-700';
  if (className.includes('9')) return 'bg-teal-100 text-teal-700';
  if (className.includes('8')) return 'bg-amber-100 text-amber-700';
  if (className.includes('7')) return 'bg-violet-100 text-violet-700';
  if (className.includes('6')) return 'bg-rose-100 text-rose-700';
  return 'bg-gray-100 text-gray-700';
}

interface ClassItem {
  id: string;
  name: string;
  section: string;
}

interface StudentItem {
  id: string;
  userId: string;
  name: string;
  admissionNo: string;
  rollNumber: string;
  gender: string;
  className: string;
  classId: string;
  parentName?: string;
}

export default function StudentList() {
  const { setSelectedStudent, navigate, selectedClassId, setSelectedClass } = useStore();
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [studentsData, classesData] = await Promise.all([
          apiFetch<StudentItem[]>('/api/students'),
          apiFetch<ClassItem[]>('/api/classes'),
        ]);
        setStudents(studentsData);
        setClasses(classesData);
      } catch {
        // Fallback data
        setStudents([
          { id: '1', userId: 'u1', name: 'Aarav Kumar', admissionNo: 'ADM2024001', rollNumber: '01', gender: 'MALE', className: 'Class 10-A', classId: 'c1' },
          { id: '2', userId: 'u2', name: 'Priya Sharma', admissionNo: 'ADM2024002', rollNumber: '02', gender: 'FEMALE', className: 'Class 10-A', classId: 'c1' },
          { id: '3', userId: 'u3', name: 'Rohan Patel', admissionNo: 'ADM2024003', rollNumber: '03', gender: 'MALE', className: 'Class 9-B', classId: 'c2' },
          { id: '4', userId: 'u4', name: 'Ananya Singh', admissionNo: 'ADM2024004', rollNumber: '04', gender: 'FEMALE', className: 'Class 9-B', classId: 'c2' },
          { id: '5', userId: 'u5', name: 'Vikram Reddy', admissionNo: 'ADM2024005', rollNumber: '05', gender: 'MALE', className: 'Class 8-A', classId: 'c3' },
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

  const filteredStudents = students.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(search.toLowerCase());
    const matchClass = classFilter === 'all' || s.classId === classFilter;
    return matchSearch && matchClass;
  });

  // Unique class names for summary stats
  const uniqueClasses = new Set(students.map((s) => s.className));

  const handleStudentClick = (student: StudentItem) => {
    setSelectedStudent(student.id);
    navigate('student-profile');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        {...fadeInUp}
        transition={{ duration: 0.3 }}
      >
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Students</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{filteredStudents.length} students found</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-200"
          size="sm"
        >
          <UserPlus className="h-4 w-4 mr-1" /> Add Student
        </Button>
      </motion.div>

      {/* Summary Stats Bar */}
      <motion.div
        className="flex items-center gap-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-100 dark:border-emerald-800 px-4 py-3"
        {...fadeInUp}
        transition={{ duration: 0.3, delay: 0.08 }}
      >
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{students.length}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-none">Students</p>
          </div>
        </div>
        <div className="h-8 w-px bg-emerald-200" />
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100">
            <BookOpen className="h-4 w-4 text-teal-600" />
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{uniqueClasses.size}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-none">Classes</p>
          </div>
        </div>
        {classFilter !== 'all' && (
          <>
            <div className="h-8 w-px bg-emerald-200" />
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                <GraduationCap className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{filteredStudents.length}</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-none">Showing</p>
              </div>
            </div>
          </>
        )}
      </motion.div>

      {/* Search & Filter */}
      <motion.div
        className="flex gap-3"
        {...fadeInUp}
        transition={{ duration: 0.3, delay: 0.12 }}
      >
        <div className="relative flex-1">
          <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-100/60 to-teal-100/60 dark:from-emerald-900/30 dark:to-teal-900/30 pointer-events-none" />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500 z-10" />
          <Input
            placeholder="Search by name or admission no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 relative z-10 border-emerald-200 dark:border-emerald-800 focus-visible:ring-emerald-400 bg-white/80 dark:bg-gray-800/80"
          />
        </div>
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-[140px] border-emerald-200 dark:border-emerald-800">
            <SelectValue placeholder="All Classes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}-{c.section}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Student List */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredStudents.length > 0 ? (
        <div className="space-y-2">
          {filteredStudents.map((student, idx) => {
            const genderColors = getGenderColors(student.gender);
            const initials = getInitials(student.name);
            const classBadgeColor = getClassColor(student.className);

            return (
              <motion.div
                key={student.id}
                {...fadeInUp}
                transition={{ duration: 0.35, delay: 0.08 * idx }}
              >
                <Card
                  className="border-0 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer rounded-xl bg-white dark:bg-gray-800"
                  onClick={() => handleStudentClick(student)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-full shrink-0 font-bold text-sm ${genderColors.avatarBg} ${genderColors.avatarText}`}>
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{student.name}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600">
                            {student.admissionNo}
                          </Badge>
                          <span className="text-xs text-gray-500 dark:text-gray-400">Roll: {student.rollNumber}</span>
                          <Badge className={`text-[10px] px-1.5 py-0 border-0 font-medium ${classBadgeColor}`}>
                            {student.className}
                          </Badge>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-300 dark:text-gray-600 shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <motion.div
          className="text-center py-16"
          {...fadeInUp}
          transition={{ duration: 0.4 }}
        >
          <div className="relative inline-flex items-center justify-center mb-4">
            <div className="absolute h-24 w-24 rounded-full bg-emerald-50 dark:bg-emerald-950/30" />
            <div className="absolute h-18 w-18 rounded-full bg-emerald-100/60 dark:bg-emerald-900/20" style={{ width: '72px', height: '72px' }} />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
              <Users className="h-8 w-8 text-emerald-400 dark:text-emerald-500" />
            </div>
          </div>
          <p className="text-gray-700 dark:text-gray-300 font-semibold text-base">No students found</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1.5 max-w-xs mx-auto">Try adjusting your search or class filter to find students</p>
          <Button
            variant="outline"
            className="mt-4 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
            size="sm"
            onClick={() => { setSearch(''); setClassFilter('all'); }}
          >
            Clear Filters
          </Button>
        </motion.div>
      )}

      <StudentForm open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
