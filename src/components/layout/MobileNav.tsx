'use client';

import { useStore, UserRole } from '@/store';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  FileText,
  IndianRupee,
  Bell,
  BookOpen,
  CalendarDays,
  Briefcase,
  CalendarRange,
  CalendarOff,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'students', label: 'Students', icon: Users, roles: ['ADMIN'] },
  { id: 'teachers', label: 'Staff', icon: Briefcase, roles: ['ADMIN'] },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['ADMIN', 'TEACHER', 'PARENT'] },
  { id: 'exams', label: 'Exams', icon: FileText, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'fees', label: 'Fees', icon: IndianRupee, roles: ['ADMIN', 'PARENT'] },
  { id: 'homework', label: 'Homework', icon: BookOpen, roles: ['TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays, roles: ['TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'notices', label: 'Notices', icon: Bell, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'calendar', label: 'Calendar', icon: CalendarRange, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'leaves', label: 'Leaves', icon: CalendarOff, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
];

export default function MobileNav() {
  const { user, currentView, navigate } = useStore();

  if (!user) return null;

  const visibleItems = navItems.filter((item) => item.roles.includes(user.role));

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden safe-area-bottom">
      {/* Subtle top border/shadow */}
      <div className="h-px bg-gradient-to-r from-transparent via-emerald-200 to-transparent" />
      <div className="bg-white/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around px-1 py-1.5">
          {visibleItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id ||
              (currentView === 'student-profile' && item.id === 'students') ||
              (currentView === 'attendance-history' && item.id === 'attendance') ||
              (currentView === 'attendance-summary' && item.id === 'attendance') ||
              (currentView === 'exam-marks' && item.id === 'exams') ||
              (currentView === 'report-card' && item.id === 'exams') ||
              (currentView === 'fee-structures' && item.id === 'fees');

            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 text-xs transition-all duration-200 min-w-[56px]',
                  isActive
                    ? 'text-emerald-700'
                    : 'text-gray-400 hover:text-gray-600'
                )}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                {/* Active background pill */}
                {isActive && (
                  <span className="absolute inset-0 rounded-xl bg-gradient-to-b from-emerald-50 to-teal-50 shadow-sm" />
                )}

                {/* Active indicator dot */}
                {isActive && (
                  <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-1 w-5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500" />
                )}

                <span className="relative">
                  <Icon className={cn('h-5 w-5 transition-all duration-200', isActive && 'text-emerald-600')} />
                </span>
                <span className={cn(
                  'relative font-medium transition-all duration-200',
                  isActive && 'font-bold text-emerald-700 text-[11px]'
                )}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
