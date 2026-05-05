'use client';

import { useState } from 'react';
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
  Settings,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Bus,
  BookOpenCheck,
  MessageSquare,
  BarChart3,
  CalendarHeart,
  Bot,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { motion, AnimatePresence } from 'framer-motion';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
  section?: 'main' | 'academic' | 'communication' | 'settings';
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'main' },
  { id: 'students', label: 'Students', icon: Users, roles: ['ADMIN'], section: 'main' },
  { id: 'teachers', label: 'Staff', icon: Briefcase, roles: ['ADMIN'], section: 'main' },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['ADMIN', 'TEACHER', 'PARENT'], section: 'academic' },
  { id: 'exams', label: 'Examinations', icon: FileText, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'academic' },
  { id: 'fees', label: 'Fee Management', icon: IndianRupee, roles: ['ADMIN', 'PARENT'], section: 'academic' },
  { id: 'homework', label: 'Homework', icon: BookOpen, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'academic' },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'academic' },
  { id: 'notices', label: 'Notice Board', icon: Bell, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'calendar', label: 'Calendar', icon: CalendarRange, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'leaves', label: 'Leave Requests', icon: CalendarOff, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'transport', label: 'Transport', icon: Bus, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'library', label: 'Library', icon: BookOpenCheck, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'events', label: 'Events', icon: CalendarHeart, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'ai-assistant', label: 'AI Assistant', icon: Bot, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'communication' },
  { id: 'notification-templates', label: 'Templates', icon: FileText, roles: ['ADMIN'], section: 'communication' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, roles: ['ADMIN'], section: 'reports' },
  { id: 'profile', label: 'My Profile', icon: UserCircle, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'settings' },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['ADMIN', 'TEACHER', 'PARENT', 'STUDENT'], section: 'settings' },
];

const sectionLabels: Record<string, { label: string; icon?: React.ElementType }> = {
  main: { label: 'Main' },
  academic: { label: 'Academic' },
  communication: { label: 'Communication' },
  settings: { label: 'Account' },
  reports: { label: 'Reports' },
};

export default function Sidebar() {
  const { user, currentView, navigate } = useStore();
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  if (!user) return null;

  const visibleItems = navItems.filter((item) => item.roles.includes(user.role));

  // Group items by section
  const sections = ['main', 'academic', 'communication', 'reports', 'settings'] as const;
  const groupedItems = sections.map((section) => ({
    section,
    ...sectionLabels[section],
    items: visibleItems.filter((item) => item.section === section),
  })).filter((g) => g.items.length > 0);

  const toggleSection = (section: string) => {
    setCollapsedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const isItemActive = (id: string) =>
    currentView === id ||
    (currentView === 'student-profile' && id === 'students') ||
    (currentView === 'attendance-history' && id === 'attendance') ||
    (currentView === 'attendance-summary' && id === 'attendance') ||
    (currentView === 'exam-marks' && id === 'exams') ||
    (currentView === 'report-card' && id === 'exams') ||
    (currentView === 'fee-structures' && id === 'fees');

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:top-14 border-r bg-gray-50/30">
      <ScrollArea className="flex-1 py-4">
        {/* Logo header */}
        <div className="px-4 mb-3 flex items-center gap-3">
          <motion.div
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/20"
            whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}
          >
            <GraduationCap className="h-5 w-5 text-white" />
          </motion.div>
          <div>
            <h2 className="text-sm font-bold text-gray-900">Vidya Mandir</h2>
            <p className="text-[10px] text-gray-400 flex items-center gap-1">
              <Sparkles className="h-2.5 w-2.5 text-emerald-500" />
              School ERP
            </p>
          </div>
        </div>
        <Separator className="mb-3" />

        {/* Nav sections */}
        <div className="px-3 space-y-1">
          {groupedItems.map((group) => {
            const isCollapsed = collapsedSections[group.section];
            const activeInSection = group.items.some((item) => isItemActive(item.id));

            return (
              <div key={group.section} className="mb-2">
                {/* Section header - collapsible */}
                {group.section !== 'main' && (
                  <button
                    onClick={() => toggleSection(group.section)}
                    className="flex items-center gap-2 w-full px-2 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors"
                  >
                    <motion.div
                      animate={{ rotate: isCollapsed ? 0 : 90 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronRight className="h-3 w-3" />
                    </motion.div>
                    {group.label}
                    <div className="flex-1 h-px bg-gray-100" />
                  </button>
                )}

                {/* Nav items */}
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-0.5">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = isItemActive(item.id);

                          const button = (
                            <motion.button
                              key={item.id}
                              onClick={() => navigate(item.id)}
                              className={cn(
                                'flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm transition-all duration-200 relative group',
                                isActive
                                  ? 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 font-semibold shadow-sm shadow-emerald-500/5'
                                  : 'text-gray-600 hover:bg-gray-100/80 hover:text-gray-900'
                              )}
                              whileHover={{ x: isActive ? 0 : 2 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              {/* Active indicator */}
                              <AnimatePresence>
                                {isActive && (
                                  <motion.div
                                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-gradient-to-b from-emerald-500 to-teal-500"
                                    initial={{ scaleY: 0 }}
                                    animate={{ scaleY: 1 }}
                                    exit={{ scaleY: 0 }}
                                    transition={{ duration: 0.2 }}
                                    style={{ transformOrigin: 'center' }}
                                  />
                                )}
                              </AnimatePresence>

                              <motion.div
                                className={cn(
                                  'flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200',
                                  isActive
                                    ? 'bg-emerald-100 text-emerald-600 shadow-sm'
                                    : 'text-gray-400 group-hover:text-gray-600 group-hover:bg-gray-100'
                                )}
                                whileHover={{ scale: 1.05 }}
                              >
                                <Icon className="h-4.5 w-4.5" />
                              </motion.div>

                              <span className="truncate">{item.label}</span>

                              {/* Hover arrow */}
                              {!isActive && (
                                <motion.div
                                  className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
                                </motion.div>
                              )}
                            </motion.button>
                          );

                          return button;
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Section dividers */}
                {group.section !== 'settings' && (
                  <div className="mt-2 flex items-center gap-2 px-2">
                    <div className="flex-1 h-px bg-gradient-to-r from-gray-100 to-transparent" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Version footer */}
        <div className="px-4 mt-4">
          <div className="flex items-center gap-2 px-2 py-2 rounded-lg bg-gradient-to-r from-emerald-50/50 to-teal-50/50 border border-emerald-100/50">
            <Sparkles className="h-3 w-3 text-emerald-500" />
            <span className="text-[10px] text-emerald-600 font-medium">v2.0 — All systems operational</span>
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
