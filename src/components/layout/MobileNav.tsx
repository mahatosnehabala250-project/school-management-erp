'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  UserCircle,
  Settings,
  MoreHorizontal,
  GraduationCap,
  Bus,
  BookOpenCheck,
  BarChart3,
  MessageSquare,
  CalendarHeart,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiFetch } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
  badgeKey?: string;
  section?: 'main' | 'academic' | 'communication' | 'settings';
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'main' },
  { id: 'students', label: 'Students', icon: Users, roles: ['ADMIN'], section: 'main' },
  { id: 'teachers', label: 'Staff', icon: Briefcase, roles: ['ADMIN'], section: 'main' },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['ADMIN', 'TEACHER', 'PARENT'], badgeKey: 'attendance', section: 'academic' },
  { id: 'exams', label: 'Exams', icon: FileText, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'academic' },
  { id: 'fees', label: 'Fees', icon: IndianRupee, roles: ['ADMIN', 'PARENT'], badgeKey: 'fees', section: 'academic' },
  { id: 'homework', label: 'Homework', icon: BookOpen, roles: ['TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'homework', section: 'academic' },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays, roles: ['TEACHER', 'PARENT', 'STUDENT'], section: 'academic' },
  { id: 'notices', label: 'Notices', icon: Bell, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'notices', section: 'communication' },
  { id: 'calendar', label: 'Calendar', icon: CalendarRange, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'events', section: 'communication' },
  { id: 'leaves', label: 'Leaves', icon: CalendarOff, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'leaves', section: 'communication' },
  { id: 'transport', label: 'Transport', icon: Bus, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'library', label: 'Library', icon: BookOpenCheck, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'messages', section: 'communication' },
  { id: 'events', label: 'Events', icon: CalendarHeart, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'notification-templates', label: 'Templates', icon: FileText, roles: ['ADMIN'], section: 'communication' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, roles: ['ADMIN'], section: 'reports' },
  { id: 'profile', label: 'Profile', icon: UserCircle, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'settings' },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'settings' },
];

const sectionLabels: Record<string, { label: string }> = {
  main: { label: 'Main' },
  academic: { label: 'Academic' },
  communication: { label: 'Communication' },
  settings: { label: 'Account' },
  reports: { label: 'Reports' },
};

const sectionOrder = ['main', 'academic', 'communication', 'reports', 'settings'] as const;

export default function MobileNav() {
  const { user, currentView, navigate, token } = useStore();
  const [activeTap, setActiveTap] = useState<string | null>(null);
  const [dismissedBadges, setDismissedBadges] = useState<Set<string>>(new Set());
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [apiBadgeCounts, setApiBadgeCounts] = useState<Record<string, number>>({});
  const fetchIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch live badge counts from API
  const fetchBadgeCounts = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiFetch<Record<string, number>>('/api/badge-counts');
      setApiBadgeCounts(data);
    } catch {
      // Silently fail — badges will show 0
    }
  }, [token]);

  useEffect(() => {
    // Use setTimeout for initial fetch to avoid calling setState directly in effect
    const timeoutId = setTimeout(fetchBadgeCounts, 0);
    fetchIntervalRef.current = setInterval(fetchBadgeCounts, 60_000);
    return () => {
      clearTimeout(timeoutId);
      if (fetchIntervalRef.current) clearInterval(fetchIntervalRef.current);
    };
  }, [fetchBadgeCounts]);

  // Compute badge counts from API data + dismissed state
  const badgeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    navItems.forEach((item) => {
      if (item.badgeKey && apiBadgeCounts[item.badgeKey]) {
        const count = apiBadgeCounts[item.badgeKey];
        if (count > 0 && !dismissedBadges.has(item.id)) {
          counts[item.id] = count;
        }
      }
    });
    return counts;
  }, [apiBadgeCounts, dismissedBadges]);

  if (!user) return null;

  const visibleItems = navItems.filter((item) => item.roles.includes(user.role));
  const displayedItems = visibleItems.slice(0, 4);
  const hiddenItems = visibleItems.slice(4);
  const hiddenCount = hiddenItems.length;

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

  const handleMoreItemTap = (id: string) => {
    navigate(id);
    setMoreSheetOpen(false);
  };

  // Group hidden items by section
  const groupedHiddenItems = sectionOrder.map((section) => ({
    section,
    ...sectionLabels[section],
    items: hiddenItems.filter((item) => item.section === section),
  })).filter((g) => g.items.length > 0);

  // Total hidden badges count
  const totalHiddenBadges = hiddenItems.reduce((sum, item) => {
    return sum + (badgeCounts[item.id] || 0);
  }, 0);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden safe-area-bottom">
      {/* Subtle top border */}
      <div className="h-px bg-gradient-to-r from-transparent via-emerald-200 dark:via-emerald-800 to-transparent" />
      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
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
                    ? 'text-emerald-700 dark:text-emerald-300'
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
                      className="absolute inset-x-1 -top-1 h-8 rounded-2xl bg-gradient-to-b from-emerald-50 to-teal-50/80 dark:from-emerald-950/50 dark:to-teal-950/50 shadow-sm shadow-emerald-500/5"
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
                      isActive ? 'text-emerald-600 dark:text-emerald-400' : isTapping ? 'text-emerald-500' : 'text-gray-400'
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
                          className="absolute -top-2 -right-3 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[9px] font-bold text-white px-1 shadow-sm ring-2 ring-white dark:ring-gray-900"
                        >
                          {badge}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </span>

                <span className={cn(
                  'relative font-medium transition-all duration-200',
                  isActive ? 'font-bold text-emerald-700 dark:text-emerald-300 text-[11px]' : 'text-[10px]'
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

          {/* More Button */}
          <motion.button
            onClick={() => setMoreSheetOpen(true)}
            className={cn(
              'relative flex flex-col items-center justify-center gap-0.5 rounded-2xl px-3 py-2 text-xs min-w-[56px] select-none',
              moreSheetOpen
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-gray-400'
            )}
            aria-label="More options"
            animate={
              moreSheetOpen
                ? { scale: [1, 0.95, 1] }
                : {}
            }
            transition={{ duration: 0.2 }}
          >
            <AnimatePresence>
              {moreSheetOpen && (
                <motion.span
                  className="absolute inset-x-1 -top-1 h-8 rounded-2xl bg-gradient-to-b from-emerald-50 to-teal-50/80 dark:from-emerald-950/50 dark:to-teal-950/50 shadow-sm shadow-emerald-500/5"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </AnimatePresence>

            <span className="relative">
              <motion.div
                animate={
                  moreSheetOpen
                    ? { rotate: [0, 90] }
                    : {}
                }
                transition={{ duration: 0.2 }}
              >
                <MoreHorizontal className={cn(
                  'h-5 w-5 transition-colors duration-200',
                  moreSheetOpen ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'
                )} />
              </motion.div>

              {/* Count badge on More button */}
              {totalHiddenBadges > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-3 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[9px] font-bold text-white px-1 shadow-sm ring-2 ring-white dark:ring-gray-900"
                >
                  {totalHiddenBadges}
                </motion.span>
              )}
            </span>

            <span className={cn(
              'relative font-medium transition-all duration-200',
              moreSheetOpen ? 'font-bold text-emerald-700 dark:text-emerald-300 text-[11px]' : 'text-[10px]'
            )}>
              More
            </span>
            {hiddenCount > 0 && (
              <span className="absolute -top-0.5 right-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-[8px] font-bold text-gray-500 dark:text-gray-300 px-1">
                {hiddenCount}
              </span>
            )}
          </motion.button>
        </div>

        {/* Safe area spacer for iOS */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </div>

      {/* More Sheet */}
      <Sheet open={moreSheetOpen} onOpenChange={setMoreSheetOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[70vh] p-0 bg-white dark:bg-gray-900">
          <SheetHeader className="p-4 pb-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <div className="text-left">
                <SheetTitle className="text-base font-bold text-gray-900 dark:text-gray-100">
                  All Menu Items
                </SheetTitle>
                <SheetDescription className="text-xs text-gray-500">
                  {hiddenCount} items available
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          <div className="px-2 pb-6 overflow-y-auto max-h-[55vh]">
            {groupedHiddenItems.map((group, groupIdx) => (
              <motion.div
                key={group.section}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: groupIdx * 0.06 }}
              >
                {/* Section header */}
                <div className="px-3 py-2">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
                    {group.label}
                  </span>
                </div>

                {/* Section items */}
                <div className="space-y-0.5 px-1">
                  {group.items.map((item, itemIdx) => {
                    const Icon = item.icon;
                    const isActive = isItemActive(item.id);
                    const badge = badgeCounts[item.id];

                    return (
                      <motion.button
                        key={item.id}
                        onClick={() => handleMoreItemTap(item.id)}
                        className={cn(
                          'flex items-center gap-3 w-full rounded-xl px-3 py-3 text-sm transition-all duration-200 relative',
                          isActive
                            ? 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 text-emerald-700 dark:text-emerald-300 font-semibold'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                        )}
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: groupIdx * 0.06 + itemIdx * 0.04 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {/* Active indicator */}
                        {isActive && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-gradient-to-b from-emerald-500 to-teal-500" />
                        )}

                        <div className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-lg transition-all duration-200',
                          isActive
                            ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                        )}>
                          <Icon className="h-4.5 w-4.5" />
                        </div>

                        <span className="flex-1 text-left truncate">{item.label}</span>

                        {badge && (
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[10px] font-bold text-white px-1.5">
                            {badge}
                          </span>
                        )}

                        {isActive && (
                          <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Section divider */}
                {groupIdx < groupedHiddenItems.length - 1 && (
                  <Separator className="my-2 mx-4 bg-gray-100 dark:bg-gray-800" />
                )}
              </motion.div>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
