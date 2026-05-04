'use client';

import { useStore, UserRole } from '@/store';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  FileText,
  IndianRupee,
  Bell,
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
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['ADMIN', 'TEACHER', 'PARENT'] },
  { id: 'exams', label: 'Exams', icon: FileText, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'fees', label: 'Fees', icon: IndianRupee, roles: ['ADMIN', 'PARENT'] },
  { id: 'notices', label: 'Notices', icon: Bell, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
];

export default function MobileNav() {
  const { user, currentView, navigate } = useStore();

  if (!user) return null;

  const visibleItems = navItems.filter((item) => item.roles.includes(user.role));

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-white md:hidden safe-area-bottom">
      <div className="flex items-center justify-around px-1 py-1">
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
                'flex flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-xs transition-colors min-w-[56px]',
                isActive
                  ? 'text-emerald-600'
                  : 'text-gray-500 hover:text-gray-700'
              )}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className={cn('h-5 w-5', isActive && 'stroke-[2.5px]')} />
              <span className={cn('font-medium', isActive && 'font-semibold')}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
