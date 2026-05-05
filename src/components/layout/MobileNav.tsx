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
  GripHorizontal,
  X,
  Bot,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiFetch } from '@/lib/api';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { Separator } from '@/components/ui/separator';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
  badgeKey?: string;
  section?: 'main' | 'academic' | 'communication' | 'settings' | 'reports';
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'main' },
  { id: 'students', label: 'Students', icon: Users, roles: ['ADMIN'], section: 'main' },
  { id: 'teachers', label: 'Staff', icon: Briefcase, roles: ['ADMIN'], section: 'main' },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['ADMIN', 'TEACHER', 'PARENT'], badgeKey: 'attendance', section: 'academic' },
  { id: 'exams', label: 'Exams', icon: FileText, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'academic' },
  { id: 'fees', label: 'Fees', icon: IndianRupee, roles: ['ADMIN', 'PARENT'], badgeKey: 'fees', section: 'academic' },
  { id: 'homework', label: 'Homework', icon: BookOpen, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'homework', section: 'academic' },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'academic' },
  { id: 'notices', label: 'Notices', icon: Bell, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'notices', section: 'communication' },
  { id: 'calendar', label: 'Calendar', icon: CalendarRange, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'events', section: 'communication' },
  { id: 'leaves', label: 'Leaves', icon: CalendarOff, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'leaves', section: 'communication' },
  { id: 'transport', label: 'Transport', icon: Bus, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'library', label: 'Library', icon: BookOpenCheck, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], badgeKey: 'messages', section: 'communication' },
  { id: 'events', label: 'Events', icon: CalendarHeart, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'ai-assistant', label: 'AI Assistant', icon: Bot, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'notification-templates', label: 'Templates', icon: FileText, roles: ['ADMIN'], section: 'communication' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, roles: ['ADMIN'], section: 'reports' },
  { id: 'profile', label: 'Profile', icon: UserCircle, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'settings' },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'settings' },
];

const sectionLabels: Record<string, { label: string; icon: React.ElementType }> = {
  academic: { label: 'Academic', icon: GraduationCap },
  communication: { label: 'Communication', icon: MessageSquare },
  reports: { label: 'Reports', icon: BarChart3 },
  settings: { label: 'Account', icon: UserCircle },
};

const sectionOrder = ['academic', 'communication', 'reports', 'settings'] as const;

// Section accent colors for the More panel
const sectionColors: Record<string, { bg: string; iconBg: string; iconText: string; border: string }> = {
  academic: {
    bg: 'from-amber-50 to-orange-50/50 dark:from-amber-950/20 dark:to-orange-950/10',
    iconBg: 'bg-amber-100 dark:bg-amber-900/40',
    iconText: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-200/60 dark:border-amber-800/40',
  },
  communication: {
    bg: 'from-emerald-50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/10',
    iconBg: 'bg-emerald-100 dark:bg-emerald-900/40',
    iconText: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200/60 dark:border-emerald-800/40',
  },
  reports: {
    bg: 'from-teal-50 to-cyan-50/50 dark:from-teal-950/20 dark:to-cyan-950/10',
    iconBg: 'bg-teal-100 dark:bg-teal-900/40',
    iconText: 'text-teal-600 dark:text-teal-400',
    border: 'border-teal-200/60 dark:border-teal-800/40',
  },
  settings: {
    bg: 'from-gray-50 to-slate-50/50 dark:from-gray-800/20 dark:to-slate-900/10',
    iconBg: 'bg-gray-100 dark:bg-gray-700/40',
    iconText: 'text-gray-500 dark:text-gray-400',
    border: 'border-gray-200/60 dark:border-gray-700/40',
  },
};

export default function MobileNav() {
  const { user, currentView, navigate, token } = useStore();
  const [activeTap, setActiveTap] = useState<string | null>(null);
  const [dismissedBadges, setDismissedBadges] = useState<Set<string>>(new Set());
  const [morePanelOpen, setMorePanelOpen] = useState(false);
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
  const displayedItems = visibleItems.slice(0, 5);
  const hiddenItems = visibleItems.slice(5);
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
    setMorePanelOpen(false);

    // Dismiss badge on tap
    if (badgeCounts[id]) {
      setDismissedBadges((prev) => new Set(prev).add(id));
    }
  };

  // Drag-to-dismiss handler
  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 100 || info.velocity.y > 500) {
      setMorePanelOpen(false);
    }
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

  // Check if any hidden item is active
  const isMoreActive = hiddenItems.some((item) => isItemActive(item.id));

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden safe-area-bottom">
      {/* Subtle top border */}
      <div className="h-px bg-gradient-to-r from-transparent via-emerald-200 dark:via-emerald-800 to-transparent" />
      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around px-0.5 py-1.5">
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
                  'relative flex flex-col items-center justify-center gap-0.5 rounded-2xl px-2.5 py-2 text-xs min-w-[52px] select-none',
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
                      className="absolute inset-0 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30"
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

          {/* More Button — 6th item */}
          <motion.button
            onClick={() => setMorePanelOpen(true)}
            className={cn(
              'relative flex flex-col items-center justify-center gap-0.5 rounded-2xl px-2.5 py-2 text-xs min-w-[52px] select-none',
              morePanelOpen || isMoreActive
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-gray-400'
            )}
            aria-label="More options"
            aria-expanded={morePanelOpen}
            animate={
              morePanelOpen
                ? { scale: [1, 0.95, 1] }
                : {}
            }
            transition={{ duration: 0.2 }}
          >
            {/* Active state when a hidden item is active */}
            <AnimatePresence>
              {(morePanelOpen || isMoreActive) && (
                <motion.span
                  className={cn(
                    'absolute inset-x-1 -top-1 h-8 rounded-2xl shadow-sm',
                    isMoreActive && !morePanelOpen
                      ? 'bg-gradient-to-b from-emerald-50 to-teal-50/80 dark:from-emerald-950/50 dark:to-teal-950/50 shadow-emerald-500/5'
                      : 'bg-gradient-to-b from-amber-50 to-orange-50/50 dark:from-amber-950/30 dark:to-orange-950/20 shadow-amber-500/5'
                  )}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </AnimatePresence>

            {/* Top indicator when hidden item is active */}
            <AnimatePresence>
              {isMoreActive && !morePanelOpen && (
                <motion.span
                  className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-[3px] rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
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
                  morePanelOpen
                    ? { rotate: [0, 45] }
                    : {}
                }
                transition={{ duration: 0.2 }}
              >
                <GripHorizontal className={cn(
                  'h-5 w-5 transition-colors duration-200',
                  morePanelOpen || isMoreActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'
                )} />
              </motion.div>

              {/* Badge count on More button */}
              <AnimatePresence>
                {totalHiddenBadges > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-2 -right-3 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[9px] font-bold text-white px-1 shadow-sm ring-2 ring-white dark:ring-gray-900"
                  >
                    {totalHiddenBadges}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>

            <span className={cn(
              'relative font-medium transition-all duration-200',
              morePanelOpen || isMoreActive ? 'font-bold text-emerald-700 dark:text-emerald-300 text-[11px]' : 'text-[10px]'
            )}>
              More
            </span>
            {hiddenCount > 0 && (
              <span className="absolute -top-0.5 right-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-[8px] font-bold text-gray-500 dark:text-gray-300 px-1">
                {hiddenCount}
              </span>
            )}
          </motion.button>
        </div>

        {/* Safe area spacer for iOS */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </div>

      {/* More Panel — Custom framer-motion slide-up */}
      <AnimatePresence>
        {morePanelOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-[60] bg-black/40 dark:bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMorePanelOpen(false)}
            />

            {/* Slide-up panel */}
            <motion.div
              className="fixed inset-x-0 bottom-0 z-[70] flex flex-col rounded-t-3xl bg-white dark:bg-gray-900 shadow-[0_-8px_40px_rgba(0,0,0,0.15)]"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 350, damping: 35 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.05, bottom: 0.4 }}
              onDragEnd={handleDragEnd}
              style={{ touchAction: 'none' }}
            >
              {/* Drag handle area */}
              <div className="flex flex-col items-center pt-3 pb-1 cursor-grab active:cursor-grabbing">
                {/* Handle indicator */}
                <motion.div
                  className="h-1.5 w-10 rounded-full bg-gray-300 dark:bg-gray-600"
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                />
              </div>

              {/* Panel header */}
              <div className="flex items-center justify-between px-5 pt-2 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20">
                    <GraduationCap className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
                      More Options
                    </h2>
                    <p className="text-[11px] text-gray-400 dark:text-gray-500">
                      {hiddenCount} menu items available
                    </p>
                  </div>
                </div>
                <motion.button
                  onClick={() => setMorePanelOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  whileTap={{ scale: 0.9 }}
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              {/* Gradient accent line */}
              <div className="h-px bg-gradient-to-r from-transparent via-emerald-300 dark:via-emerald-700 to-transparent" />

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-3 pt-3 pb-8 max-h-[60vh]">
                {groupedHiddenItems.map((group, groupIdx) => {
                  const SectionIcon = group.icon;
                  const colors = sectionColors[group.section];

                  return (
                    <motion.div
                      key={group.section}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.05 + groupIdx * 0.07 }}
                    >
                      {/* Section header */}
                      <div className="flex items-center gap-2 px-2 py-2">
                        <div className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-md',
                          colors.iconBg
                        )}>
                          <SectionIcon className={cn('h-3 w-3', colors.iconText)} />
                        </div>
                        <span className={cn(
                          'text-[10px] font-semibold uppercase tracking-widest',
                          colors.iconText
                        )}>
                          {group.label}
                        </span>
                        <div className="flex-1 h-px bg-gradient-to-r from-gray-100 dark:from-gray-800 to-transparent" />
                        <span className="text-[9px] text-gray-300 dark:text-gray-600 font-medium">
                          {group.items.length}
                        </span>
                      </div>

                      {/* Section items card */}
                      <div className={cn(
                        'rounded-2xl border bg-gradient-to-br overflow-hidden mb-3',
                        colors.bg,
                        colors.border
                      )}>
                        <div className="divide-y divide-gray-100/60 dark:divide-gray-800/60">
                          {group.items.map((item, itemIdx) => {
                            const Icon = item.icon;
                            const isActive = isItemActive(item.id);
                            const badge = badgeCounts[item.id];

                            return (
                              <motion.button
                                key={item.id}
                                onClick={() => handleMoreItemTap(item.id)}
                                className={cn(
                                  'flex items-center gap-3 w-full px-4 py-3 text-sm transition-all duration-200 relative',
                                  isActive
                                    ? 'bg-white/80 dark:bg-gray-800/50'
                                    : 'hover:bg-white/50 dark:hover:bg-gray-800/30'
                                )}
                                initial={{ opacity: 0, x: 16 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                  duration: 0.25,
                                  delay: 0.08 + groupIdx * 0.07 + itemIdx * 0.04,
                                }}
                                whileTap={{ scale: 0.98 }}
                              >
                                {/* Active left accent bar */}
                                {isActive && (
                                  <motion.div
                                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-to-b from-emerald-500 to-teal-500"
                                    layoutId="morePanelActive"
                                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                  />
                                )}

                                {/* Icon */}
                                <div className={cn(
                                  'flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200 shrink-0',
                                  isActive
                                    ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 shadow-sm shadow-emerald-500/10'
                                    : 'bg-white/80 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400'
                                )}>
                                  <Icon className="h-4.5 w-4.5" />
                                </div>

                                {/* Label */}
                                <span className={cn(
                                  'flex-1 text-left truncate transition-colors duration-200',
                                  isActive
                                    ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                                    : 'text-gray-700 dark:text-gray-300'
                                )}>
                                  {item.label}
                                </span>

                                {/* Badge */}
                                {badge && (
                                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[10px] font-bold text-white px-1.5 shadow-sm">
                                    {badge}
                                  </span>
                                )}

                                {/* Active dot */}
                                {isActive && (
                                  <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-2 h-2 rounded-full bg-emerald-500"
                                  />
                                )}

                                {/* Inactive chevron */}
                                {!isActive && (
                                  <svg className="h-4 w-4 text-gray-300 dark:text-gray-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                  </svg>
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Bottom safe area */}
                <div className="h-4" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}
