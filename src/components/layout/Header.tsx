'use client';

import { useStore } from '@/store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LogOut, GraduationCap } from 'lucide-react';

const roleConfig: Record<string, { bg: string; text: string; dot: string }> = {
  ADMIN: { bg: 'bg-emerald-100/80', text: 'text-emerald-800', dot: 'bg-emerald-500' },
  TEACHER: { bg: 'bg-amber-100/80', text: 'text-amber-800', dot: 'bg-amber-500' },
  PARENT: { bg: 'bg-teal-100/80', text: 'text-teal-800', dot: 'bg-teal-500' },
  STUDENT: { bg: 'bg-violet-100/80', text: 'text-violet-800', dot: 'bg-violet-500' },
};

const avatarGradients: Record<string, string> = {
  ADMIN: 'from-emerald-500 to-emerald-600',
  TEACHER: 'from-amber-500 to-amber-600',
  PARENT: 'from-teal-500 to-teal-600',
  STUDENT: 'from-violet-500 to-violet-600',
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

  if (!user) return null;

  const role = roleConfig[user.role] || roleConfig.STUDENT;
  const gradient = avatarGradients[user.role] || avatarGradients.STUDENT;

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Gradient top bar */}
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />

      <div className="bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-b border-gray-100 shadow-sm">
        <div className="flex h-14 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 shadow-sm shadow-emerald-500/20">
              <GraduationCap className="h-4.5 w-4.5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-gray-900 tracking-tight">Vidya Mandir School</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Avatar with initials - clickable to profile */}
            <button
              onClick={() => navigate('profile')}
              className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-white text-xs font-bold shadow-sm hover:opacity-90 transition-opacity cursor-pointer`}
              aria-label="View Profile"
            >
              {getInitials(user.name)}
            </button>

            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-gray-900 leading-tight">{user.name}</p>
              <p className="text-xs text-gray-400 leading-tight">{user.email}</p>
            </div>

            {/* Stylish role badge */}
            <Badge className={`${role.bg} ${role.text} border-0 text-xs font-semibold px-2.5 py-0.5 flex items-center gap-1.5`}>
              <span className={`h-1.5 w-1.5 rounded-full ${role.dot}`} />
              {user.role}
            </Badge>

            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              className="text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors rounded-lg"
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
