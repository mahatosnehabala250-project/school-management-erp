'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/store';
import { apiPost } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  GraduationCap,
  Loader2,
  Eye,
  EyeOff,
  BookOpen,
  Mail,
  Lock,
  BarChart3,
  Users,
  MessageSquare,
  Shield,
  GraduationCapIcon,
  UserCheck,
  UserCircle,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Standard labeled input (no floating labels) ── */
function LabeledInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  required,
  autoComplete,
  showPassword,
  onTogglePassword,
  icon: Icon,
  hasPasswordToggle,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  autoComplete?: string;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  icon?: React.ElementType;
  hasPasswordToggle?: boolean;
}) {
  const [focused, setFocused] = useState(false);

  const hasIcon = !!Icon;
  const hasToggle = !!hasPasswordToggle;

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-gray-700 dark:text-gray-300"
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <div
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 z-10 transition-colors duration-200 ${
              focused
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-gray-400 dark:text-gray-500'
            }`}
          >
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
          className={`peer w-full h-12 rounded-xl border-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm outline-none transition-all duration-200 ${
            hasIcon ? 'pl-11' : 'pl-4'
          } ${hasToggle ? 'pr-11' : 'pr-4'} ${
            focused
              ? 'border-emerald-400 dark:border-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.1)] dark:shadow-[0_0_0_3px_rgba(16,185,129,0.2)]'
              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
          }`}
          placeholder=""
        />
        {hasToggle && onTogglePassword && (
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
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.button>
        )}
      </div>
    </div>
  );
}

/* ── Shimmer button ── */
function ShimmerButton({
  loading,
  children,
  onClick,
  type = 'submit',
  disabled,
}: {
  loading: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'submit' | 'button';
  disabled?: boolean;
}) {
  return (
    <motion.div
      whileTap={{ scale: loading ? 1 : 0.98 }}
      className="relative overflow-hidden rounded-xl w-full"
    >
      <AnimatePresence>
        {loading && (
          <motion.div
            className="absolute inset-0 z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              style={{
                animation: 'shimmer 1.5s infinite',
              }}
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
    </motion.div>
  );
}

/* ── Left panel floating geometric shapes ── */
function FloatingShapes() {
  const shapes = [
    { x: '10%', y: '15%', size: 60, type: 'circle', delay: 0, duration: 8 },
    { x: '80%', y: '10%', size: 40, type: 'square', delay: 1, duration: 10 },
    { x: '70%', y: '70%', size: 50, type: 'circle', delay: 2, duration: 9 },
    { x: '15%', y: '75%', size: 35, type: 'square', delay: 0.5, duration: 11 },
    { x: '50%', y: '20%', size: 25, type: 'circle', delay: 3, duration: 7 },
    { x: '85%', y: '45%', size: 30, type: 'square', delay: 1.5, duration: 12 },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {shapes.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-white/10 bg-white/5"
          style={{
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
          }}
          animate={{
            y: [0, -20, 10, -15, 0],
            x: [0, 10, -5, 15, 0],
            rotate: [0, 45, -30, 60, 0],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

/* ── Glowing orb ── */
function GlowingOrb() {
  return (
    <motion.div
      className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full"
      style={{
        background:
          'radial-gradient(circle, rgba(16,185,129,0.15) 0%, rgba(20,184,166,0.05) 50%, transparent 70%)',
      }}
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.6, 0.9, 0.6],
      }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}

/* ── Subtle grid pattern ── */
function GridPattern() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-[0.04]">
      <svg width="100%" height="100%">
        <defs>
          <pattern
            id="grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="white"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
}

/* ── Feature highlight item ── */
function FeatureItem({
  icon: Icon,
  title,
  delay,
}: {
  icon: React.ElementType;
  title: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay }}
      className="flex items-center gap-3"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm border border-white/10">
        <Icon className="h-5 w-5 text-emerald-300" />
      </div>
      <span className="text-white/90 text-sm font-medium">{title}</span>
    </motion.div>
  );
}

/* ── Demo account card ── */
function DemoCard({
  role,
  email,
  password,
  icon: Icon,
  gradientClass,
  borderClass,
  onClick,
  delay,
}: {
  role: string;
  email: string;
  password: string;
  icon: React.ElementType;
  gradientClass: string;
  borderClass: string;
  onClick: () => void;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className={`rounded-xl bg-gradient-to-br ${gradientClass} p-3 border ${borderClass} cursor-pointer transition-all duration-200 hover:shadow-md`}
      onClick={onClick}
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/80 dark:bg-gray-800/80 shadow-sm">
          <Icon className="h-4 w-4 text-gray-700 dark:text-gray-200" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-800 dark:text-gray-200 text-xs">
            {role}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-gray-500 dark:text-gray-400">
            {email}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Main LoginPage ── */
export default function LoginPage() {
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Forgot password state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setLoading(true);

      try {
        const res: { user: any; accessToken: string; refreshToken: string; expiresIn: number } = await apiPost(
          '/api/auth/login',
          {
            email,
            password,
          }
        );
        login(res.user, res.accessToken, res.refreshToken, res.expiresIn);
        toast.success(`Welcome back, ${res.user.name}!`);
      } catch (err: any) {
        setError(err.message || 'Invalid credentials');
        toast.error(err.message || 'Login failed');
      } finally {
        setLoading(false);
      }
    },
    [email, password, login]
  );

  // Add shimmer keyframes
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes shimmer {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const demoAccounts = [
    {
      role: 'Admin',
      email: 'admin@school.com',
      password: 'admin123',
      icon: Shield,
      gradientClass:
        'from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20',
      borderClass:
        'border-emerald-200/60 dark:border-emerald-800/40 hover:border-emerald-300 dark:hover:border-emerald-700',
    },
    {
      role: 'Teacher',
      email: 'priya@school.com',
      password: 'teacher123',
      icon: GraduationCapIcon,
      gradientClass:
        'from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20',
      borderClass:
        'border-amber-200/60 dark:border-amber-800/40 hover:border-amber-300 dark:hover:border-amber-700',
    },
    {
      role: 'Parent',
      email: 'suresh@mail.com',
      password: 'parent123',
      icon: UserCheck,
      gradientClass:
        'from-teal-50 to-teal-100/50 dark:from-teal-950/30 dark:to-teal-900/20',
      borderClass:
        'border-teal-200/60 dark:border-teal-800/40 hover:border-teal-300 dark:hover:border-teal-700',
    },
    {
      role: 'Student',
      email: 'adm001@school.com',
      password: 'student123',
      icon: UserCircle,
      gradientClass:
        'from-violet-50 to-violet-100/50 dark:from-violet-950/30 dark:to-violet-900/20',
      borderClass:
        'border-violet-200/60 dark:border-violet-800/40 hover:border-violet-300 dark:hover:border-violet-700',
    },
  ];

  return (
    <div className="min-h-screen flex">
      {/* ═══ Left Panel: School Branding (hidden on mobile) ═══ */}
      <div className="hidden md:flex md:w-1/2 lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900">
        <GridPattern />
        <GlowingOrb />
        <FloatingShapes />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between w-full px-8 lg:px-12 py-12">
          {/* Top: Logo + Name */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-4">
              <motion.div
                initial={{ scale: 0.6, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.15,
                  ease: [0.22, 1, 0.36, 1],
                  type: 'spring',
                }}
                className="relative"
              >
                <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-emerald-400/20 to-teal-400/20 blur-md" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 shadow-xl shadow-emerald-500/30">
                  <GraduationCap className="h-7 w-7 text-white" />
                </div>
              </motion.div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">
                  Vidya Mandir School
                </h1>
                <p className="text-emerald-300/80 text-sm mt-0.5">
                  Empowering Education Since 1985
                </p>
              </div>
            </div>
          </motion.div>

          {/* Middle: Feature Highlights */}
          <div className="space-y-6 max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h2 className="text-3xl lg:text-4xl font-bold text-white leading-tight">
                Complete School{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                  Management
                </span>{' '}
                Solution
              </h2>
              <p className="text-white/60 mt-4 text-base leading-relaxed">
                Streamline your school operations with our comprehensive ERP
                system — from attendance tracking to fee management, everything
                in one place.
              </p>
            </motion.div>

            <div className="space-y-4">
              <FeatureItem
                icon={BarChart3}
                title="Real-time Attendance"
                delay={0.5}
              />
              <FeatureItem
                icon={Users}
                title="Smart Fee Management"
                delay={0.6}
              />
              <FeatureItem
                icon={MessageSquare}
                title="Parent-Teacher Connect"
                delay={0.7}
              />
            </div>
          </div>

          {/* Bottom: Powered by */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.9 }}
            className="flex items-center gap-3"
          >
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-white/40 text-xs font-medium tracking-wide">
              Powered by Vidya ERP
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </motion.div>
        </div>
      </div>

      {/* ═══ Right Panel: Login Form ═══ */}
      <div className="w-full md:w-1/2 lg:w-[45%] flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-8 md:py-12">
        {/* Mobile-only: School branding */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="md:hidden mb-8 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/30">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Vidya Mandir School
              </h1>
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Empowering Education Since 1985
          </p>
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <Card className="w-full shadow-xl border-gray-200/80 dark:border-gray-800/80 bg-white dark:bg-gray-900 rounded-2xl overflow-hidden">
            {/* Gradient accent bar */}
            <motion.div
              className="h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: 0.8,
                delay: 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: 'left' }}
            />

            <CardContent className="px-6 md:px-8 py-8">
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25 }}
                className="text-center mb-8"
              >
                <div className="hidden md:flex items-center justify-center gap-2 mb-1.5">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.4, delay: 0.4 }}
                    className="h-px w-6 bg-emerald-300"
                  />
                  <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 dark:text-emerald-400">
                    Est. 1985
                  </span>
                  <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.4, delay: 0.4 }}
                    className="h-px w-6 bg-emerald-300"
                  />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Welcome Back
                </h2>
                <p className="mt-1.5 text-gray-500 dark:text-gray-400 text-sm">
                  Sign in to your school account
                </p>
              </motion.div>

              {/* Form */}
              <motion.form
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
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

                <LabeledInput
                  id="email"
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  required
                  autoComplete="email"
                  icon={Mail}
                />

                <LabeledInput
                  id="password"
                  label="Password"
                  type="password"
                  value={password}
                  onChange={setPassword}
                  required
                  autoComplete="current-password"
                  showPassword={showPassword}
                  onTogglePassword={() => setShowPassword(!showPassword)}
                  icon={Lock}
                  hasPasswordToggle
                />

                <ShimmerButton loading={loading}>
                  <span>Sign In</span>
                </ShimmerButton>

                {/* Forgot Password link */}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => { setForgotOpen(true); setForgotSent(false); setForgotEmail(email); }}
                    className="text-sm text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
              </motion.form>

              {/* Divider */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.55 }}
                className="relative my-7"
              >
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-gray-800" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-white dark:bg-gray-900 text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wide">
                    Demo Accounts
                  </span>
                </div>
              </motion.div>

              {/* Demo account cards - 2x2 grid */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                <div className="grid grid-cols-2 gap-3">
                  {demoAccounts.map((demo, idx) => (
                    <DemoCard
                      key={demo.role}
                      role={demo.role}
                      email={demo.email}
                      password={demo.password}
                      icon={demo.icon}
                      gradientClass={demo.gradientClass}
                      borderClass={demo.borderClass}
                      onClick={() => {
                        setEmail(demo.email);
                        setPassword(demo.password);
                      }}
                      delay={0.7 + idx * 0.08}
                    />
                  ))}
                </div>
              </motion.div>
            </CardContent>
          </Card>

          {/* Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.9 }}
            className="mt-6 text-xs text-gray-400 dark:text-gray-500 text-center"
          >
            © 2025 Vidya Mandir School. All rights reserved.
          </motion.p>
        </motion.div>
      </div>

      {/* ═══ Forgot Password Dialog ═══ */}
      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl border-0 shadow-xl p-0 overflow-hidden">
          {/* Gradient accent bar */}
          <div className="h-1 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500" />
          <div className="px-6 py-6">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2.5 text-lg">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/50">
                  <KeyRound className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                Reset Password
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500 dark:text-gray-400 mt-1.5">
                {forgotSent
                  ? 'Check your email for a password reset link.'
                  : 'Enter your email and we\'ll send you a reset link.'}
              </DialogDescription>
            </DialogHeader>

            {forgotSent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-6 space-y-4"
              >
                <div className="flex flex-col items-center py-4 text-center">
                  <div className="h-16 w-16 rounded-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center mb-4">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                    Reset link sent to your email
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    The link will expire in 1 hour. Check your spam folder too.
                  </p>
                </div>
                <Button
                  onClick={() => setForgotOpen(false)}
                  className="w-full h-11 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl"
                >
                  Back to Login
                </Button>
              </motion.div>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!forgotEmail.trim()) return;
                  setForgotLoading(true);
                  try {
                    await apiPost('/api/auth/forgot-password', { email: forgotEmail });
                    setForgotSent(true);
                    toast.success('Reset link sent successfully!');
                  } catch (err: any) {
                    toast.error(err.message || 'Failed to send reset link');
                  } finally {
                    setForgotLoading(false);
                  }
                }}
                className="mt-6 space-y-4"
              >
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                      <Mail className="h-4 w-4" />
                    </div>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full h-11 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm pl-11 pr-4 outline-none focus:border-amber-400 dark:focus:border-amber-500 focus:shadow-[0_0_0_3px_rgba(245,158,11,0.1)] transition-all"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40">
                  <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    For demo purposes, check the server console for the reset token.
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setForgotOpen(false)}
                    className="flex-1 h-11 rounded-xl border-gray-200 dark:border-gray-700"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={forgotLoading || !forgotEmail.trim()}
                    className="flex-1 h-11 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl"
                  >
                    {forgotLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Send Reset Link'
                    )}
                  </Button>
                </div>
              </motion.form>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
