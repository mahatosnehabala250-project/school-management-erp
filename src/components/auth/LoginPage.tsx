'use client';

import { useState } from 'react';
import { useStore } from '@/store';
import { apiPost } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, Loader2, Eye, EyeOff, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res: { user: any; token: string } = await apiPost('/api/auth/login', {
        email,
        password,
      });
      login(res.user, res.token);
      toast.success(`Welcome back, ${res.user.name}!`);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4 py-8">
      {/* Gradient background layers */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-400/30 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-emerald-700/40 via-transparent to-transparent" />

      {/* Decorative floating elements */}
      <div className="absolute top-16 left-8 w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm" />
      <div className="absolute top-32 right-12 w-12 h-12 rounded-full bg-white/8 backdrop-blur-sm" />
      <div className="absolute bottom-24 left-16 w-16 h-16 rounded-full bg-white/6 backdrop-blur-sm" />
      <div className="absolute bottom-40 right-8 w-24 h-24 rounded-full bg-white/5 backdrop-blur-sm" />
      <div className="absolute top-1/3 left-1/4 w-3 h-3 rounded-full bg-white/20" />
      <div className="absolute top-1/2 right-1/3 w-2 h-2 rounded-full bg-white/15" />
      <div className="absolute bottom-1/3 left-1/3 w-4 h-4 rounded-full bg-white/10" />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <Card className="w-full shadow-2xl border border-white/20 backdrop-blur-xl bg-white/95 rounded-2xl overflow-hidden">
          {/* Gradient accent bar on top */}
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />

          <CardHeader className="text-center space-y-4 pb-2 pt-6">
            {/* Logo with decorative ring */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto relative"
            >
              <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-emerald-200/60 to-teal-200/60 blur-sm" />
              <div className="absolute -inset-1 rounded-full border-2 border-dashed border-emerald-200/60" />
              <div className="relative flex h-18 w-18 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25">
                <GraduationCap className="h-9 w-9 text-white" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
            >
              <div className="flex items-center justify-center gap-2 mb-1">
                <BookOpen className="h-4 w-4 text-emerald-600" />
                <span className="text-xs font-semibold tracking-widest uppercase text-emerald-600">Est. 1985</span>
                <BookOpen className="h-4 w-4 text-emerald-600" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900 tracking-tight">
                Vidya Mandir School
              </CardTitle>
              <CardDescription className="mt-1.5 text-gray-500">
                School Management System — Sign in to continue
              </CardDescription>
            </motion.div>
          </CardHeader>

          <CardContent className="px-6 pb-6">
            <motion.form
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="h-11 rounded-lg border-gray-200 bg-gray-50/50 focus:bg-white transition-colors"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="h-11 pr-10 rounded-lg border-gray-200 bg-gray-50/50 focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-lg shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/40 transition-all duration-200"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </motion.form>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="mt-6 border-t border-gray-100 pt-4"
            >
              <p className="text-xs text-center text-gray-400 mb-3">Demo Accounts</p>
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                <div className="rounded-lg bg-gray-50 p-2.5 border border-gray-100 hover:border-emerald-200 transition-colors">
                  <p className="font-medium text-gray-700">Admin</p>
                  <p className="mt-0.5 truncate">admin@school.com</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-2.5 border border-gray-100 hover:border-emerald-200 transition-colors">
                  <p className="font-medium text-gray-700">Teacher</p>
                  <p className="mt-0.5 truncate">priya@school.com</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-2.5 border border-gray-100 hover:border-emerald-200 transition-colors">
                  <p className="font-medium text-gray-700">Parent</p>
                  <p className="mt-0.5 truncate">suresh@mail.com</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-2.5 border border-gray-100 hover:border-emerald-200 transition-colors">
                  <p className="font-medium text-gray-700">Student</p>
                  <p className="mt-0.5 truncate">adm001@school.com</p>
                </div>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="relative z-10 mt-6 text-xs text-white/70 text-center"
      >
        © 2025 Vidya Mandir School. All rights reserved.
      </motion.p>
    </div>
  );
}
