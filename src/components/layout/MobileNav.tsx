'use client';

import { useState, useMemo } from 'react';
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
import { motion, AnimatePresence } from 'framer-motion';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
  badge?: (role: UserRole) => number | undefined;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'students', label: 'Students', icon: Users, roles: ['ADMIN'] },
  { id: 'teachers', label: 'Staff', icon: Briefcase, roles: ['ADMIN'] },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['ADMIN', 'TEACHER', 'PARENT'], badge: () => 2 },
  { id: 'exams', label: 'Exams', icon: FileText, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'fees', label: 'Fees', icon: IndianRupee, roles: ['ADMIN', 'PARENT'] },
  { id: 'homework', label: 'Homework', icon: BookOpen, roles: ['TEACHER', 'PARENT', 'STUDENT'], badge: () => 3 },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays, roles: ['TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'notices', label: 'Notices', icon: Bell, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badge: () => 4 },
  { id: 'calendar', label: 'Calendar', icon: CalendarRange, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'] },
  { id: 'leaves', label: 'Leaves', icon: CalendarOff, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badge: () => 1 },
];

export default function MobileNav() {
  const { user, currentView, navigate } = useStore();
  const [activeTap, setActiveTap] = useState<string | null>(null);
  const [dismissedBadges, setDismissedBadges] = useState<Set<string>>(new Set());

  // Compute badge counts from nav items
  const badgeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    navItems.forEach((item) => {
      if (item.badge) {
        const count = item.badge(user?.role || 'STUDENT');
        if (count && count > 0 && !dismissedBadges.has(item.id)) counts[item.id] = count;
      }
    });
    return counts;
  }, [user?.role, dismissedBadges]);

  if (!user) return null;

  const visibleItems = navItems.filter((item) => item.roles.includes(user.role));
  const displayedItems = visibleItems.slice(0, 5);

  const isItemActive = (id: string) =>
    currentView === id ||
    (currentView === 'student-profile' && id === 'students') ||
    (currentView === 'attendance-history' && id === 'attendance') ||
    (currentView === 'attendance-summary' && id === 'attendance') ||
    (currentView === 'exam-marks' && id === 'exams') ||
    (currentView === 'report-card' && id === 'exams') ||
    (currentView === 'fee-structures' && id === 'fees');

  const handleTap = (id: string) => {
    setActiveTap(id);
    setTimeout(() => setActiveTap(null), 300);
    navigate(id);

    // Dismiss badge on tap
    if (badgeCounts[id]) {
      setDismissedBadges((prev) => new Set(prev).add(id));
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden safe-area-bottom">
      {/* Subtle top border */}
      <div className="h-px bg-gradient-to-r from-transparent via-emerald-200 to-transparent" />
      <div className="bg-white/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around px-1 py-1.5">
          {displayedItems.map((item) => {
            const Icon = item.icon;
            const isActive = isItemActive(item.id);
            const isTapping = activeTap === item.id;
            const badge = badgeCounts[item.id];

            return (
              <motion.button
                key={item.id}
                onClick={() => handleTap(item.id)}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 rounded-2xl px-3 py-2 text-xs min-w-[56px] select-none',
                  isActive
                    ? 'text-emerald-700'
                    : 'text-gray-400'
                )}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                animate={
                  isTapping
                    ? { scale: [1, 0.88, 1.08, 1], y: [0, 2, -1, 0] }
                    : {}
                }
                transition={{ duration: 0.3 }}
              >
                {/* Active background pill */}
                <AnimatePresence>
                  {isActive && (
                    <motion.span
                      className="absolute inset-x-1 -top-1 h-8 rounded-2xl bg-gradient-to-b from-emerald-50 to-teal-50/80 shadow-sm shadow-emerald-500/5"
                      layoutId="mobileNavActive"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </AnimatePresence>

                {/* Active indicator line */}
                <AnimatePresence>
                  {isActive && (
                    <motion.span
                      className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-[3px] rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                      initial={{ width: 0 }}
                      animate={{ width: 24 }}
                      exit={{ width: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    />
                  )}
                </AnimatePresence>

                <span className="relative">
                  <motion.div
                    animate={
                      isTapping
                        ? { scale: [1, 1.3, 0.9, 1], rotate: [0, -10, 10, 0] }
                        : isActive
                        ? { scale: [1, 1.05, 1] }
                        : {}
                    }
                    transition={{ duration: 0.3 }}
                    className="relative"
                  >
                    <Icon className={cn(
                      'h-5 w-5 transition-colors duration-200',
                      isActive ? 'text-emerald-600' : isTapping ? 'text-emerald-500' : 'text-gray-400'
                    )} />

                    {/* Badge */}
                    <AnimatePresence>
                      {badge && !isActive && (
                        <motion.span
                          key={`badge-${item.id}`}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                          className="absolute -top-2 -right-3 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[9px] font-bold text-white px-1 shadow-sm ring-2 ring-white"
                        >
                          {badge}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </span>

                <span className={cn(
                  'relative font-medium transition-all duration-200',
                  isActive ? 'font-bold text-emerald-700 text-[11px]' : 'text-[10px]'
                )}>
                  {item.label}
                </span>

                {/* Haptic ripple effect */}
                <AnimatePresence>
                  {isTapping && (
                    <motion.span
                      className="absolute inset-0 rounded-2xl bg-emerald-100"
                      initial={{ opacity: 0.5, scale: 0.8 }}
                      animate={{ opacity: 0, scale: 1.2 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                    />
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>

        {/* Safe area spacer for iOS */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </div>
    </nav>
  );
}
