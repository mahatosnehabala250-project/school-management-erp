'use client';

import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import {
  Sun,
  Moon,
  Monitor,
  Type,
  Globe,
  Bell,
  BellRing,
  Mail,
  Smartphone,
  Settings,
  Check,
  Palette,
  MessageSquare,
} from 'lucide-react';
import { useStore, AppSettings, ThemeMode, FontSize, LanguagePref } from '@/store';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.08 } },
};

// Font size CSS class mapping
const fontSizeClasses: Record<FontSize, string> = {
  small: 'text-[14px]',
  medium: 'text-base',
  large: 'text-[17px]',
};

// Theme options
const themeOptions: { value: ThemeMode; label: string; icon: React.ElementType; description: string }[] = [
  { value: 'light', label: 'Light', icon: Sun, description: 'A bright, clean appearance' },
  { value: 'dark', label: 'Dark', icon: Moon, description: 'Easy on the eyes at night' },
  { value: 'system', label: 'System', icon: Monitor, description: 'Follow your device setting' },
];

// Font size options
const fontSizeOptions: { value: FontSize; label: string; preview: string }[] = [
  { value: 'small', label: 'Small', preview: 'Aa' },
  { value: 'medium', label: 'Medium', preview: 'Aa' },
  { value: 'large', label: 'Large', preview: 'Aa' },
];

const fontSizePreviewClasses: Record<FontSize, string> = {
  small: 'text-xs',
  medium: 'text-sm',
  large: 'text-base',
};

// Language options
const languageOptions: { value: LanguagePref; label: string; native: string }[] = [
  { value: 'en', label: 'English', native: 'English' },
  { value: 'hi', label: 'Hindi', native: 'हिन्दी' },
];

export default function SettingsPage() {
  const { settings, setTheme, setFontSize, setLanguage, setEmailNotifications, setPushNotifications } = useStore();
  const { theme: activeTheme, setTheme: setNextTheme } = useTheme();

  const handleThemeChange = (value: ThemeMode) => {
    setTheme(value);
    setNextTheme(value);
  };

  return (
    <div className={cn('space-y-6', fontSizeClasses[settings.fontSize])}>
      {/* Page Header */}
      <motion.div {...fadeInUp}>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-sm shadow-emerald-500/20">
            <Settings className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Manage your preferences</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6"
      >
        {/* Appearance Section */}
        <motion.div variants={fadeInUp}>
          <Card className="border-0 shadow-sm rounded-xl bg-white dark:bg-gray-900">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <CardTitle className="text-base">Appearance</CardTitle>
              </div>
              <CardDescription>Customize how the app looks and feels</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Theme Selection */}
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Sun className="h-4 w-4 text-amber-500" />
                  Theme
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {themeOptions.map((option) => {
                    const Icon = option.icon;
                    const isActive = settings.theme === option.value;
                    return (
                      <button
                        key={option.value}
                        onClick={() => handleThemeChange(option.value)}
                        className={cn(
                          'relative flex items-center gap-3 rounded-xl border-2 p-3.5 text-left transition-all duration-200',
                          isActive
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-sm shadow-emerald-500/10'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-900'
                        )}
                      >
                        <div className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
                          isActive
                            ? 'bg-emerald-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                        )}>
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            'text-sm font-semibold',
                            isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-700 dark:text-gray-300'
                          )}>
                            {option.label}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
                            {option.description}
                          </p>
                        </div>
                        {isActive && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-2 right-2"
                          >
                            <div className="h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          </motion.div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Separator />

              {/* Font Size Selection */}
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Type className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                  Font Size
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {fontSizeOptions.map((option) => {
                    const isActive = settings.fontSize === option.value;
                    return (
                      <button
                        key={option.value}
                        onClick={() => setFontSize(option.value)}
                        className={cn(
                          'relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200',
                          isActive
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-sm shadow-emerald-500/10'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-900'
                        )}
                      >
                        <span className={cn(
                          'font-bold',
                          fontSizePreviewClasses[option.value],
                          isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'
                        )}>
                          {option.preview}
                        </span>
                        <span className={cn(
                          'text-xs font-medium',
                          isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-500 dark:text-gray-400'
                        )}>
                          {option.label}
                        </span>
                        {isActive && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute -top-1.5 -right-1.5"
                          >
                            <div className="h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          </motion.div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Language Section */}
        <motion.div variants={fadeInUp}>
          <Card className="border-0 shadow-sm rounded-xl bg-white dark:bg-gray-900">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <CardTitle className="text-base">Language</CardTitle>
              </div>
              <CardDescription>Select your preferred language</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {languageOptions.map((option) => {
                  const isActive = settings.language === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setLanguage(option.value)}
                      className={cn(
                        'relative flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all duration-200',
                        isActive
                          ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 shadow-sm shadow-blue-500/10'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-900'
                      )}
                    >
                      <div className="flex-1">
                        <p className={cn(
                          'text-sm font-semibold',
                          isActive ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'
                        )}>
                          {option.label}
                        </p>
                        <p className="text-lg text-gray-400 dark:text-gray-500">{option.native}</p>
                      </div>
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-3 right-3"
                        >
                          <div className="h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center">
                            <Check className="h-3 w-3 text-white" />
                          </div>
                        </motion.div>
                      )}
                      <Badge variant="outline" className={cn(
                        'text-[10px] px-2 py-0 border',
                        isActive
                          ? 'border-blue-300 dark:border-blue-700 text-blue-600 dark:text-blue-400'
                          : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500'
                      )}>
                        {option.value === 'en' ? 'English' : 'हिन्दी'}
                      </Badge>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5" />
                Display only — full translation coming soon
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Notification Preferences Section */}
        <motion.div variants={fadeInUp}>
          <Card className="border-0 shadow-sm rounded-xl bg-white dark:bg-gray-900">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <CardTitle className="text-base">Notifications</CardTitle>
              </div>
              <CardDescription>Choose how you want to be notified</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Email Notifications */}
              <div className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50">
                    <Mail className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Email Notifications</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">Receive updates via email</p>
                  </div>
                </div>
                <button
                  onClick={() => setEmailNotifications(!settings.emailNotifications)}
                  className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 shrink-0',
                    settings.emailNotifications
                      ? 'bg-emerald-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  )}
                  aria-pressed={settings.emailNotifications}
                >
                  <motion.span
                    animate={{ x: settings.emailNotifications ? 20 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="inline-block h-5 w-5 rounded-full bg-white shadow-sm"
                  />
                </button>
              </div>

              {/* Push Notifications */}
              <div className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-950/50">
                    <Smartphone className="h-5 w-5 text-violet-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Push Notifications</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">Get browser push alerts</p>
                  </div>
                </div>
                <button
                  onClick={() => setPushNotifications(!settings.pushNotifications)}
                  className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 shrink-0',
                    settings.pushNotifications
                      ? 'bg-emerald-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  )}
                  aria-pressed={settings.pushNotifications}
                >
                  <motion.span
                    animate={{ x: settings.pushNotifications ? 20 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="inline-block h-5 w-5 rounded-full bg-white shadow-sm"
                  />
                </button>
              </div>

              <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
                <BellRing className="h-3.5 w-3.5" />
                Display only — push delivery coming soon
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Current Settings Summary */}
        <motion.div variants={fadeInUp}>
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Current Settings</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="text-xs border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400">
                <Sun className="h-3 w-3 mr-1" />
                {settings.theme}
              </Badge>
              <Badge variant="outline" className="text-xs border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400">
                <Type className="h-3 w-3 mr-1" />
                {settings.fontSize}
              </Badge>
              <Badge variant="outline" className="text-xs border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400">
                <Globe className="h-3 w-3 mr-1" />
                {settings.language === 'en' ? 'English' : 'Hindi'}
              </Badge>
              <Badge variant="outline" className={cn(
                'text-xs',
                settings.emailNotifications
                  ? 'border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400'
                  : 'border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
              )}>
                <Mail className="h-3 w-3 mr-1" />
                Email {settings.emailNotifications ? 'On' : 'Off'}
              </Badge>
              <Badge variant="outline" className={cn(
                'text-xs',
                settings.pushNotifications
                  ? 'border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400'
                  : 'border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
              )}>
                <Smartphone className="h-3 w-3 mr-1" />
                Push {settings.pushNotifications ? 'On' : 'Off'}
              </Badge>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
