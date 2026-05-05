'use client';

import { useState } from 'react';
import { useStore } from '@/store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, GraduationCap, Bell, User, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const roleConfig: Record<string, { bg: string; text: string; dot: string }> = {
  ADMIN: { bg: 'bg-emerald-100/80', text: 'text-emerald-800', dot: 'bg-emerald-500' },
  TEACHER: { bg: 'bg-amber-100/80', text: 'text-amber-800', dot: 'bg-amber-500' },
  PARENT: { bg: 'bg-teal-100/80', text: 'text-teal-800', dot: 'bg-teal-500' },
  STUDENT: { bg: 'bg-violet-100/80', text: 'text-violet-800', dot: 'bg-violet-500' },
};

const avatarGradients: Record<string, string> = {
  ADMIN: 'from-emerald-500 to-teal-500',
  TEACHER: 'from-amber-500 to-orange-500',
  PARENT: 'from-teal-500 to-cyan-500',
  STUDENT: 'from-violet-500 to-purple-500',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function Header() {
  const { user, logout, navigate } = useStore();
  const [notificationCount, setNotificationCount] = useState(3);
  const [showNotifications, setShowNotifications] = useState(false);

  if (!user) return null;

  const role = roleConfig[user.role] || roleConfig.STUDENT;
  const gradient = avatarGradients[user.role] || avatarGradients.STUDENT;

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Animated gradient top bar */}
      <div className="h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 relative overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', repeatDelay: 2 }}
        />
      </div>

      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-gray-900/80 border-b border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="flex h-14 items-center justify-between px-4 md:px-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <motion.div
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/25"
              whileHover={{ scale: 1.05, rotate: [0, -3, 3, 0] }}
              transition={{ duration: 0.3 }}
            >
              <GraduationCap className="h-5 w-5 text-white" />
            </motion.div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-gray-900 dark:text-gray-100 tracking-tight">Vidya Mandir School</h1>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 -mt-0.5">School Management System</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification Bell with Badge */}
            <motion.div
              whileTap={{ scale: 0.9 }}
              className="relative"
            >
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications) {
                    navigate('notices');
                    setNotificationCount(0);
                  }
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all duration-200 border border-gray-100 dark:border-gray-700 hover:border-emerald-200 dark:hover:border-emerald-800"
                aria-label="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                <AnimatePresence>
                  {notificationCount > 0 && (
                    <motion.span
                      key={notificationCount}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                      className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[10px] font-bold text-white px-1 shadow-md shadow-red-500/30 ring-2 ring-white dark:ring-gray-900"
                    >
                      {notificationCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
              {/* Pulse ring animation when notifications exist */}
              {notificationCount > 0 && (
                <motion.div
                  className="absolute inset-0 rounded-xl border-2 border-red-300"
                  animate={{ scale: [1, 1.15], opacity: [0.6, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </motion.div>

            {/* User Dropdown Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <motion.button
                  className="flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer group"
                  whileHover={{ scale: 1.01 }}
                >
                  <motion.div
                    className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-white text-xs font-bold shadow-md ring-2 ring-white dark:ring-gray-900 group-hover:ring-emerald-100 dark:group-hover:ring-emerald-900 transition-all`}
                    whileHover={{ scale: 1.05 }}
                  >
                    {getInitials(user.name)}
                  </motion.div>
                  <div className="hidden md:block text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight">{user.name}</p>
                    <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-tight">{user.email}</p>
                  </div>

                  {/* Role badge - hidden on very small screens */}
                  <Badge className={`${role.bg} ${role.text} border-0 text-[10px] font-semibold px-2 py-0.5 flex items-center gap-1 hidden lg:flex`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${role.dot}`} />
                    {user.role}
                  </Badge>
                </motion.button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5 border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl">
                <DropdownMenuLabel className="px-2 py-1.5">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-white text-sm font-bold shadow-md`}>
                      {getInitials(user.name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{user.name}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{user.email}</p>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1" />
                <DropdownMenuItem
                  onClick={() => navigate('profile')}
                  className="rounded-lg px-2.5 py-2 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                >
                  <User className="h-4 w-4 mr-2 text-gray-400 dark:text-gray-500" />
                  <span className="text-sm dark:text-gray-300">My Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate('profile')}
                  className="rounded-lg px-2.5 py-2 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                >
                  <Settings className="h-4 w-4 mr-2 text-gray-400 dark:text-gray-500" />
                  <span className="text-sm dark:text-gray-300">Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-1" />
                <DropdownMenuItem
                  onClick={logout}
                  className="rounded-lg px-2.5 py-2 cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 transition-colors text-red-500 dark:text-red-400 focus:text-red-600"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  <span className="text-sm font-medium">Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Logout button for mobile (when dropdown not visible) */}
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              className="md:hidden text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors rounded-xl"
              aria-label="Logout"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
