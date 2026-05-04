'use client';

import { useStore, UserRole } from '@/store';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  FileText,
  IndianRupee,
  Bell,
  GraduationCap,
  BookOpen,
  CalendarDays,
  Briefcase,
  CalendarRange,
  CalendarOff,
  UserCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'students', label: 'Students', icon: Users, roles: ['ADMIN'] },
  { id: 'teachers', label: 'Staff', icon: Briefcase, roles: ['ADMIN'] },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['ADMIN', 'TEACHER', 'PARENT'] },
  { id: 'exams', label: 'Examinations', icon: FileText, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'fees', label: 'Fee Management', icon: IndianRupee, roles: ['ADMIN', 'PARENT'] },
  { id: 'homework', label: 'Homework', icon: BookOpen, roles: ['TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays, roles: ['TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'notices', label: 'Notice Board', icon: Bell, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'calendar', label: 'Calendar', icon: CalendarRange, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'leaves', label: 'Leave Requests', icon: CalendarOff, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'profile', label: 'My Profile', icon: UserCircle, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
];

export default function Sidebar() {
  const { user, currentView, navigate } = useStore();

  if (!user) return null;

  const visibleItems = navItems.filter((item) => item.roles.includes(user.role));
  const mainItems = visibleItems.filter((item) => item.id !== 'profile');
  const profileItem = visibleItems.find((item) => item.id === 'profile');

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:top-14 border-r bg-gray-50/50">
      <ScrollArea className="flex-1 py-4">
        <div className="px-4 mb-3 flex items-center gap-3">
          <GraduationCap className="h-8 w-8 text-emerald-600" />
          <div>
            <h2 className="text-sm font-bold text-gray-900">Vidya Mandir</h2>
            <p className="text-xs text-gray-500">School ERP</p>
          </div>
        </div>
        <Separator className="mb-2" />
        <div className="space-y-1 px-3">
          {mainItems.map((item) => {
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
                  'flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <Icon className={cn('h-5 w-5', isActive && 'text-emerald-600')} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Profile at bottom */}
        {profileItem && (
          <>
            <Separator className="my-3 mx-3" />
            <div className="space-y-1 px-3">
              <button
                onClick={() => navigate(profileItem.id)}
                className={cn(
                  'flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm transition-colors',
                  currentView === 'profile'
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <UserCircle className={cn('h-5 w-5', currentView === 'profile' && 'text-emerald-600')} />
                {profileItem.label}
              </button>
            </div>
          </>
        )}
      </ScrollArea>
    </aside>
  );
}
