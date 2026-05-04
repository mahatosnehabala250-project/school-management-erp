'use client';

import { useStore } from '@/store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LogOut, GraduationCap } from 'lucide-react';

const roleColors: Record<string, string> = {
  ADMIN: 'bg-emerald-100 text-emerald-800',
  TEACHER: 'bg-amber-100 text-amber-800',
  PARENT: 'bg-sky-100 text-sky-800',
  STUDENT: 'bg-violet-100 text-violet-800',
};

export default function Header() {
  const { user, logout } = useStore();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="flex h-14 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-6 w-6 text-emerald-600" />
          <div className="hidden sm:block">
            <h1 className="text-sm font-semibold text-gray-900">Vidya Mandir School</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-gray-900">{user.name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
          <Badge className={`${roleColors[user.role] || ''} border-0 text-xs font-medium`}>
            {user.role}
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            className="text-gray-500 hover:text-red-600"
            aria-label="Logout"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
