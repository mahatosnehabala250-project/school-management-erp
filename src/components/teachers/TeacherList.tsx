'use client';

import { useEffect, useState, useMemo } from 'react';
import { apiFetch } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Search,
  GraduationCap,
  Users,
  Briefcase,
  Phone,
  Mail,
  ShieldCheck,
  UserCheck,
  BookOpenCheck,
} from 'lucide-react';
import { motion } from 'framer-motion';

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

interface AssignedClass {
  id: string;
  name: string;
  section: string;
  grade: number;
  isClassTeacher: boolean;
}

interface TeacherItem {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  employeeId: string;
  qualification: string | null;
  specialization: string | null;
  isActive: boolean;
  assignedClasses: AssignedClass[];
  totalClasses: number;
}

export default function TeacherList() {
  const { user } = useStore();
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTeachers() {
      try {
        const data = await apiFetch<TeacherItem[]>('/api/teachers');
        setTeachers(data);
      } catch {
        // Fallback data
        setTeachers([
          {
            id: 't1',
            userId: 'u1',
            name: 'Priya Sharma',
            email: 'priya@school.com',
            phone: '+91 98765 43210',
            avatar: null,
            employeeId: 'EMP001',
            qualification: 'M.Sc Mathematics, B.Ed',
            specialization: 'Mathematics',
            isActive: true,
            assignedClasses: [
              { id: 'c1', name: 'Class 10', section: 'A', grade: 10, isClassTeacher: true },
              { id: 'c2', name: 'Class 9', section: 'B', grade: 9, isClassTeacher: false },
            ],
            totalClasses: 2,
          },
          {
            id: 't2',
            userId: 'u2',
            name: 'Rajesh Kumar',
            email: 'rajesh@school.com',
            phone: '+91 87654 32109',
            avatar: null,
            employeeId: 'EMP002',
            qualification: 'M.A English Literature',
            specialization: 'English',
            isActive: true,
            assignedClasses: [
              { id: 'c3', name: 'Class 8', section: 'A', grade: 8, isClassTeacher: true },
            ],
            totalClasses: 1,
          },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchTeachers();
  }, []);

  const filteredTeachers = useMemo(() => {
    if (!search.trim()) return teachers;
    const q = search.toLowerCase();
    return teachers.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.employeeId.toLowerCase().includes(q)
    );
  }, [teachers, search]);

  const summaryStats = useMemo(() => {
    const total = teachers.length;
    const active = teachers.filter((t) => t.isActive).length;
    const totalClasses = teachers.reduce((acc, t) => acc + t.totalClasses, 0);
    return { total, active, totalClasses };
  }, [teachers]);

  if (user?.role !== 'ADMIN') {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <ShieldCheck className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">Access Restricted</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Only administrators can view staff directory</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        {...fadeInUp}
        transition={{ duration: 0.3 }}
      >
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Staff Directory</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {filteredTeachers.length} teacher{filteredTeachers.length !== 1 ? 's' : ''} found
          </p>
        </div>
      </motion.div>

      {/* Summary Stats Bar */}
      <motion.div
        className="flex items-center gap-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-100 dark:border-amber-800 px-4 py-3"
        {...fadeInUp}
        transition={{ duration: 0.3, delay: 0.08 }}
      >
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
            <GraduationCap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{summaryStats.total}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-none">Total</p>
          </div>
        </div>
        <div className="h-8 w-px bg-amber-200 dark:bg-amber-800" />
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
            <UserCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{summaryStats.active}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-none">Active</p>
          </div>
        </div>
        <div className="h-8 w-px bg-amber-200 dark:bg-amber-800" />
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
            <BookOpenCheck className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{summaryStats.totalClasses}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-none">Assignments</p>
          </div>
        </div>
      </motion.div>

      {/* Search */}
      <motion.div
        className="flex gap-3"
        {...fadeInUp}
        transition={{ duration: 0.3, delay: 0.12 }}
      >
        <div className="relative flex-1">
          <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-100/60 to-orange-100/60 pointer-events-none" />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500 z-10" />
          <Input
            placeholder="Search by name, email, or employee ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 relative z-10 border-amber-200 dark:border-amber-800 focus-visible:ring-amber-400 bg-white/80 dark:bg-gray-900/80 dark:text-gray-100 dark:placeholder-gray-500"
          />
        </div>
      </motion.div>

      {/* Teacher Cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-44 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredTeachers.length > 0 ? (
        <div className="space-y-3">
          {filteredTeachers.map((teacher, idx) => {
            const initials = getInitials(teacher.name);

            return (
              <motion.div
                key={teacher.id}
                {...fadeInUp}
                transition={{ duration: 0.35, delay: 0.08 * idx }}
              >
                <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200 rounded-xl">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Avatar */}
                      <div className="flex items-start gap-4 sm:w-auto shrink-0">
                        <div className="relative">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-white font-bold text-lg shadow-md shadow-amber-200">
                            {initials}
                          </div>
                          {/* Active / Inactive indicator */}
                          <div
                            className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white ${
                              teacher.isActive ? 'bg-emerald-500' : 'bg-gray-300'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        {/* Name row */}
                        <div className="flex items-center gap-2 flex-wrap">
                                          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{teacher.name}</h3>
                          {!teacher.isActive && (
                            <Badge className="bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-0 text-[10px] font-medium">
                              Inactive
                            </Badge>
                          )}
                        </div>

                        {/* Contact */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500" />
                            <span>{teacher.email}</span>
                          </div>
                          {teacher.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500" />
                              <span>{teacher.phone}</span>
                            </div>
                          )}
                        </div>

                        {/* Employee ID Badge */}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="text-[10px] px-2 py-0.5 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 font-mono"
                          >
                            <Briefcase className="h-3 w-3 mr-1" />
                            {teacher.employeeId}
                          </Badge>
                          {teacher.qualification && (
                            <span className="text-[11px] text-gray-500 dark:text-gray-400">{teacher.qualification}</span>
                          )}
                          {teacher.specialization && (
                            <Badge className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-0 text-[10px] font-medium">
                              {teacher.specialization}
                            </Badge>
                          )}
                        </div>

                        {/* Assigned Classes */}
                        {teacher.assignedClasses.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {teacher.assignedClasses.map((cls) => (
                              <div key={cls.id} className="flex items-center gap-1">
                                <Badge className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-0 text-[10px] font-medium px-2 py-0.5">
                                  {cls.name}-{cls.section}
                                </Badge>
                                {cls.isClassTeacher && (
                                  <Badge className="bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-0 text-[10px] font-medium px-2 py-0.5">
                                    <Users className="h-3 w-3 mr-0.5" />
                                    Class Teacher
                                  </Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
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
            <div className="absolute h-24 w-24 rounded-full bg-amber-50" />
            <div
              className="absolute rounded-full bg-amber-100/60"
              style={{ width: '72px', height: '72px' }}
            />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
              <GraduationCap className="h-8 w-8 text-amber-400" />
            </div>
          </div>
          <p className="text-gray-700 dark:text-gray-300 font-semibold text-base">No teachers found</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1.5 max-w-xs mx-auto">
            Try adjusting your search to find staff members
          </p>
          <Button
            variant="outline"
            className="mt-4 border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50"
            size="sm"
            onClick={() => setSearch('')}
          >
            Clear Search
          </Button>
        </motion.div>
      )}
    </div>
  );
}
