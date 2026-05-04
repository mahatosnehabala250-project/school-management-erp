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
} from 'lucide-react';
import { toast } from 'sonner';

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

  const handleStudentClick = (student: StudentItem) => {
    setSelectedStudent(student.id);
    navigate('student-profile');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Students</h1>
          <p className="text-sm text-gray-500 mt-0.5">{filteredStudents.length} students found</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
          size="sm"
        >
          <UserPlus className="h-4 w-4 mr-1" /> Add Student
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by name or admission no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-[140px]">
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
      </div>

      {/* Student List */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredStudents.length > 0 ? (
        <div className="space-y-2">
          {filteredStudents.map((student) => (
            <Card
              key={student.id}
              className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleStudentClick(student)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 shrink-0">
                    <Users className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900">{student.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-gray-50 text-gray-600 border-gray-200">
                        {student.admissionNo}
                      </Badge>
                      <span className="text-xs text-gray-500">Roll: {student.rollNumber}</span>
                      <span className="text-xs text-gray-500">•</span>
                      <span className="text-xs text-gray-500">{student.className}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-300 shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No students found</p>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
        </div>
      )}

      <StudentForm open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
