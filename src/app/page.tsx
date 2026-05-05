'use client';

import { useStore } from '@/store';
import LoginPage from '@/components/auth/LoginPage';
import AppShell from '@/components/layout/AppShell';
import { useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { user, token, login, logout, setUser } = useStore();

  // Check for persisted session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser && !user) {
      try {
        const parsedUser = JSON.parse(savedUser);
        useStore.setState({ user: parsedUser, token: savedToken });
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('refreshToken');
      }
    }
  }, []);

  // Listen for auth-expired events (from API client when refresh fails)
  useEffect(() => {
    const handleAuthExpired = () => {
      logout();
    };
    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, [logout]);

  // Verify token with backend
  useEffect(() => {
    const verifyToken = async () => {
      const currentToken = useStore.getState().token;
      const currentUser = useStore.getState().user;
      if (currentToken && currentUser) {
        try {
          const me = await apiFetch<any>('/api/auth/me');
          if (me) {
            setUser(me);
          }
        } catch (err: any) {
          // Only logout on auth errors (401/403), not on server errors (500)
          // Server errors are transient and shouldn't kill the session
          const msg = (err.message || '').toLowerCase();
          if (msg.includes('unauthorized') || msg.includes('expired') || msg.includes('session')) {
            logout();
          }
          // For 500/timeout errors, keep the user logged in —
          // the auth-expired event from apiFetch will handle forced logouts
        }
      }
    };
    verifyToken();
  }, []);

  if (!user) {
    return <LoginPage />;
  }

  return <AppShell />;
}
