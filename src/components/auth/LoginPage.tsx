'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/store';
import { apiPost } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, Loader2, Eye, EyeOff, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Floating label input ── */
function FloatingInput({
  id, label, type = 'text', value, onChange, required, autoComplete, showPassword, onTogglePassword, icon: Icon,
}: {
  id: string; label: string; type?: string; value: string; onChange: (v: string) => void;
  required?: boolean; autoComplete?: string; showPassword?: boolean; onTogglePassword?: () => void; icon?: React.ElementType;
}) {
  const [focused, setFocused] = useState(false);
  const isFloating = focused || value.length > 0;

  return (
    <div className="relative">
      {Icon && (
        <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 z-10 transition-colors duration-200 ${focused ? 'text-emerald-600' : 'text-gray-400'}`}>
          <Icon className="h-4 w-4" />
        </div>
      )}
      <input
        id={id}
        type={type === 'password' && showPassword ? 'text' : type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        autoComplete={autoComplete}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`peer w-full h-12 ${Icon ? 'pl-11' : 'pl-4'} ${showPassword !== undefined ? 'pr-11' : 'pr-4'} rounded-xl border-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-900 dark:text-gray-100 text-sm placeholder-transparent outline-none transition-all duration-200 ${
          focused
            ? 'border-emerald-400 dark:border-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.1)] dark:shadow-[0_0_0_3px_rgba(16,185,129,0.2)]'
            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
        }`}
        placeholder={label}
      />
      <label
        htmlFor={id}
        className={`absolute left-${Icon ? '11' : '4'} transition-all duration-200 pointer-events-none ${
          isFloating
            ? '-top-2.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-white dark:bg-gray-900 px-1.5 rounded'
            : 'top-1/2 -translate-y-1/2 text-sm text-gray-400 dark:text-gray-500'
        }`}
      >
        {label}
      </label>
      {showPassword !== undefined && onTogglePassword && (
        <motion.button
          type="button"
          onClick={onTogglePassword}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors p-0.5"
          tabIndex={-1}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          whileTap={{ scale: 0.9 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={showPassword ? 'visible' : 'hidden'}
              initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.2 }}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </motion.div>
          </AnimatePresence>
        </motion.button>
      )}
    </div>
  );
}

/* ── Animated background wave ── */
function BackgroundWaves() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <svg className="absolute bottom-0 left-0 w-full h-64 opacity-[0.07]" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <motion.path
          d="M0,192L48,176C96,160,192,128,288,133.3C384,139,480,181,576,186.7C672,192,768,160,864,154.7C960,149,1056,171,1152,186.7C1248,203,1344,213,1392,218.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          fill="white"
          initial={{ d: "M0,192L48,176C96,160,192,128,288,133.3C384,139,480,181,576,186.7C672,192,768,160,864,154.7C960,149,1056,171,1152,186.7C1248,203,1344,213,1392,218.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" }}
          animate={{ d: "M0,224L48,213.3C96,203,192,181,288,170.7C384,160,480,160,576,165.3C672,171,768,181,864,186.7C960,192,1056,192,1152,181.3C1248,171,1344,149,1392,138.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" }}
          transition={{ duration: 6, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        />
      </svg>
      <svg className="absolute bottom-0 left-0 w-full h-48 opacity-[0.05]" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <motion.path
          d="M0,256L48,261.3C96,267,192,277,288,272C384,267,480,245,576,240C672,235,768,245,864,256C960,267,1056,277,1152,261.3C1248,245,1344,203,1392,181.3L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          fill="white"
          initial={{ d: "M0,256L48,261.3C96,267,192,277,288,272C384,267,480,245,576,240C672,235,768,245,864,256C960,267,1056,277,1152,261.3C1248,245,1344,203,1392,181.3L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" }}
          animate={{ d: "M0,224L48,229.3C96,235,192,245,288,240C384,235,480,213,576,208C672,203,768,213,864,229.3C960,245,1056,267,1152,261.3C1248,256,1344,224,1392,208L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" }}
          transition={{ duration: 8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        />
      </svg>
    </div>
  );
}

/* ── Floating particles ── */
function FloatingParticles() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const particles = mounted
    ? Array.from({ length: 20 }, (_, i) => ({
        id: i,
        size: Math.random() * 4 + 2,
        x: Math.random() * 100,
        y: Math.random() * 100,
        duration: Math.random() * 12 + 10,
        delay: Math.random() * 5,
        opacity: Math.random() * 0.15 + 0.05,
      }))
    : [];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white"
          style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%` }}
          animate={{
            y: [0, -30, 10, -20, 0],
            x: [0, 15, -10, 20, 0],
            opacity: [p.opacity, p.opacity * 2, p.opacity * 0.5, p.opacity * 1.5, p.opacity],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

/* ── Shimmer button ── */
function ShimmerButton({ loading, children, onClick, type = 'submit', disabled }: {
  loading: boolean; children: React.ReactNode; onClick?: () => void; type?: 'submit' | 'button'; disabled?: boolean;
}) {
  return (
    <motion.div whileTap={{ scale: loading ? 1 : 0.98 }} className="relative overflow-hidden rounded-xl w-full">
      {/* Shimmer overlay during loading */}
      <AnimatePresence>
        {loading && (
          <motion.div
            className="absolute inset-0 z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-[shimmer_1.5s_infinite]"
              style={{ transform: 'translateX(-100%)', animation: 'shimmer 1.5s infinite' }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <Button
        type={type}
        onClick={onClick}
        disabled={disabled || loading}
        className="relative w-full h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/40 transition-all duration-300 text-sm"
      >
        {loading ? (
          <motion.span
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in...
          </motion.span>
        ) : (
          <motion.span
            className="flex items-center justify-center gap-2"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {children}
          </motion.span>
        )}
      </Button>
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </motion.div>
  );
}

export default function LoginPage() {
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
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
  }, [email, password, login]);

  // Add global shimmer keyframes
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes shimmer {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
    `;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4 py-8">
      {/* Gradient background layers */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-400/30 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-emerald-700/40 via-transparent to-transparent" />

      {/* Animated waves */}
      <BackgroundWaves />

      {/* Floating particles */}
      <FloatingParticles />

      {/* Decorative geometric shapes */}
      <motion.div
        className="absolute top-16 left-8 w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm border border-white/10"
        animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-32 right-12 w-12 h-12 rounded-full bg-white/8 backdrop-blur-sm border border-white/10"
        animate={{ y: [0, -15, 0], rotate: [0, -8, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />
      <motion.div
        className="absolute bottom-24 left-16 w-16 h-16 rounded-2xl bg-white/6 backdrop-blur-sm border border-white/10"
        animate={{ y: [0, 12, 0], rotate: [0, 10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />
      <motion.div
        className="absolute bottom-40 right-8 w-24 h-24 rounded-full bg-white/5 backdrop-blur-sm border border-white/5"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <Card className="w-full shadow-2xl border border-white/20 dark:border-gray-700/50 backdrop-blur-xl bg-white/95 dark:bg-gray-900/95 rounded-2xl overflow-hidden">
          {/* Animated gradient accent bar */}
          <motion.div
            className="h-1.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
          />

          <CardHeader className="text-center space-y-4 pb-2 pt-8">
            {/* Logo with decorative rings */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1], type: 'spring' }}
              className="mx-auto relative"
            >
              <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-emerald-200/60 to-teal-200/60 blur-md" />
              <motion.div
                className="absolute -inset-2 rounded-full border-2 border-dashed border-emerald-200/60"
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                className="absolute -inset-4 rounded-full border border-dotted border-emerald-300/30"
                animate={{ rotate: -360 }}
                transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
              />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 shadow-xl shadow-emerald-500/30">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <GraduationCap className="h-10 w-10 text-white" />
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
            >
              <div className="flex items-center justify-center gap-2 mb-1.5">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.4, delay: 0.5 }}
                  className="h-px w-6 bg-emerald-300"
                />
                <BookOpen className="h-4 w-4 text-emerald-600" />
                <span className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600">Est. 1985</span>
                <BookOpen className="h-4 w-4 text-emerald-600" />
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.4, delay: 0.5 }}
                  className="h-px w-6 bg-emerald-300"
                />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                Vidya Mandir School
              </CardTitle>
              <CardDescription className="mt-1.5 text-gray-500 dark:text-gray-400 text-sm">
                School Management System — Sign in to continue
              </CardDescription>
            </motion.div>
          </CardHeader>

          <CardContent className="px-6 pb-6">
            <motion.form
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, height: 0, y: -5 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -5 }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" />
                      {error}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <FloatingInput
                id="email"
                label="Email Address"
                type="email"
                value={email}
                onChange={setEmail}
                required
                autoComplete="email"
                icon={BookOpen}
              />

              <FloatingInput
                id="password"
                label="Password"
                type="password"
                value={password}
                onChange={setPassword}
                required
                autoComplete="current-password"
                showPassword={showPassword}
                onTogglePassword={() => setShowPassword(!showPassword)}
                icon={GraduationCap}
              />

              <ShimmerButton loading={loading}>
                <span>Sign In</span>
              </ShimmerButton>
            </motion.form>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="mt-7 border-t border-gray-100 dark:border-gray-700 pt-5"
            >
              <p className="text-xs text-center text-gray-400 dark:text-gray-500 mb-3 font-medium tracking-wide uppercase">Demo Accounts</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { role: 'Admin', email: 'admin@school.com', password: 'admin123', color: 'from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20 border-emerald-200/60 dark:border-emerald-800/40 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/30' },
                  { role: 'Teacher', email: 'priya@school.com', password: 'teacher123', color: 'from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20 border-amber-200/60 dark:border-amber-800/40 hover:border-amber-300 dark:hover:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/30' },
                  { role: 'Parent', email: 'suresh@mail.com', password: 'parent123', color: 'from-teal-50 to-teal-100/50 dark:from-teal-950/30 dark:to-teal-900/20 border-teal-200/60 dark:border-teal-800/40 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-teal-50 dark:hover:bg-teal-900/30' },
                  { role: 'Student', email: 'adm001@school.com', password: 'student123', color: 'from-violet-50 to-violet-100/50 dark:from-violet-950/30 dark:to-violet-900/20 border-violet-200/60 dark:border-violet-800/40 hover:border-violet-300 dark:hover:border-violet-700 hover:bg-violet-50 dark:hover:bg-violet-900/30' },
                ].map((demo, idx) => (
                  <motion.div
                    key={demo.role}
                    initial={{ opacity: 0, x: idx % 2 === 0 ? -10 : 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.7 + idx * 0.08 }}
                    className={`rounded-xl bg-gradient-to-br ${demo.color} p-2.5 border cursor-pointer transition-all duration-200`}
                    onClick={() => { setEmail(demo.email); setPassword(demo.password); }}
                  >
                    <p className="font-semibold text-gray-800 dark:text-gray-200 text-xs">{demo.role}</p>
                    <p className="mt-0.5 truncate text-[11px] text-gray-500 dark:text-gray-400">{demo.email}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="relative z-10 mt-6 text-xs text-white/70 text-center"
      >
        © 2025 Vidya Mandir School. All rights reserved.
      </motion.p>
    </div>
  );
}
