import { create } from 'zustand';

export type UserRole = 'ADMIN' | 'TEACHER' | 'PARENT' | 'STUDENT';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
}

// Settings types
export type ThemeMode = 'light' | 'dark' | 'system';
export type LanguagePref = 'en' | 'hi';
export type FontSize = 'small' | 'medium' | 'large';

export interface AppSettings {
  theme: ThemeMode;
  language: LanguagePref;
  fontSize: FontSize;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

interface SettingsActions {
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: LanguagePref) => void;
  setFontSize: (fontSize: FontSize) => void;
  setEmailNotifications: (enabled: boolean) => void;
  setPushNotifications: (enabled: boolean) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

const defaultSettings: AppSettings = {
  theme: 'system',
  language: 'en',
  fontSize: 'medium',
  emailNotifications: true,
  pushNotifications: true,
};

function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return defaultSettings;
  try {
    const saved = localStorage.getItem('app-settings');
    if (saved) {
      return { ...defaultSettings, ...JSON.parse(saved) };
    }
  } catch { /* ignore */ }
  return defaultSettings;
}

function saveSettings(settings: AppSettings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('app-settings', JSON.stringify(settings));
  } catch { /* ignore */ }
}

export interface StoreState {
  // Auth state
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  tokenExpiry: number | null;

  // Navigation state
  currentView: string;

  // Selection state
  selectedClassId: string | null;
  selectedStudentId: string | null;
  selectedExamId: string | null;

  // Settings state
  settings: AppSettings;

  // Auth actions
  login: (user: User, token: string, refreshToken?: string, expiresIn?: number) => void;
  logout: () => void;
  setUser: (user: User) => void;
  updateToken: (token: string, expiresIn?: number) => void;

  // Navigation actions
  navigate: (view: string) => void;

  // Selection actions
  setSelectedClass: (classId: string | null) => void;
  setSelectedStudent: (studentId: string | null) => void;
  setSelectedExam: (examId: string | null) => void;

  // Settings actions
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: LanguagePref) => void;
  setFontSize: (fontSize: FontSize) => void;
  setEmailNotifications: (enabled: boolean) => void;
  setPushNotifications: (enabled: boolean) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  // Auth state
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  refreshToken: typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null,
  tokenExpiry: typeof window !== 'undefined'
    ? parseInt(localStorage.getItem('tokenExpiry') || '0', 10)
    : null,

  // Navigation state
  currentView: 'dashboard',

  // Selection state
  selectedClassId: null,
  selectedStudentId: null,
  selectedExamId: null,

  // Settings state
  settings: loadSettings(),

  // Auth actions
  login: (user, token, refreshToken, expiresIn) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      if (expiresIn) {
        localStorage.setItem('tokenExpiry', String(Date.now() + expiresIn * 1000));
      }
    }
    set({
      user,
      token,
      refreshToken: refreshToken || null,
      tokenExpiry: expiresIn ? Date.now() + expiresIn * 1000 : null,
      currentView: 'dashboard',
      selectedStudentId: null,
    });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('tokenExpiry');
    }
    set({
      user: null,
      token: null,
      refreshToken: null,
      tokenExpiry: null,
      currentView: 'dashboard',
      selectedClassId: null,
      selectedStudentId: null,
      selectedExamId: null,
    });
  },

  setUser: (user) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(user));
    }
    set({ user });
  },

  updateToken: (token, expiresIn) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
      if (expiresIn) {
        localStorage.setItem('tokenExpiry', String(Date.now() + expiresIn * 1000));
      }
    }
    set({
      token,
      tokenExpiry: expiresIn ? Date.now() + expiresIn * 1000 : null,
    });
  },

  // Navigation actions
  navigate: (view) => {
    const detailPages = ['student-profile', 'exam-marks', 'report-card'];
    if (!detailPages.includes(view)) {
      set({ currentView: view, selectedStudentId: null, selectedExamId: null });
    } else {
      set({ currentView: view });
    }
  },

  // Selection actions
  setSelectedClass: (classId) => set({ selectedClassId: classId }),
  setSelectedStudent: (studentId) => set({ selectedStudentId: studentId }),
  setSelectedExam: (examId) => set({ selectedExamId: examId }),

  // Settings actions
  setTheme: (theme) => {
    const settings = { ...get().settings, theme };
    saveSettings(settings);
    set({ settings });
  },
  setLanguage: (language) => {
    const settings = { ...get().settings, language };
    saveSettings(settings);
    set({ settings });
  },
  setFontSize: (fontSize) => {
    const settings = { ...get().settings, fontSize };
    saveSettings(settings);
    set({ settings });
  },
  setEmailNotifications: (emailNotifications) => {
    const settings = { ...get().settings, emailNotifications };
    saveSettings(settings);
    set({ settings });
  },
  setPushNotifications: (pushNotifications) => {
    const settings = { ...get().settings, pushNotifications };
    saveSettings(settings);
    set({ settings });
  },
  updateSettings: (partial) => {
    const settings = { ...get().settings, ...partial };
    saveSettings(settings);
    set({ settings });
  },
}));
