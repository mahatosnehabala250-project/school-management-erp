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

export interface StoreState {
  // Auth state
  user: User | null;
  token: string | null;

  // Navigation state
  currentView: string;

  // Selection state
  selectedClassId: string | null;
  selectedStudentId: string | null;
  selectedExamId: string | null;

  // Auth actions
  login: (user: User, token: string) => void;
  logout: () => void;
  setUser: (user: User) => void;

  // Navigation actions
  navigate: (view: string) => void;

  // Selection actions
  setSelectedClass: (classId: string | null) => void;
  setSelectedStudent: (studentId: string | null) => void;
  setSelectedExam: (examId: string | null) => void;
}

export const useStore = create<StoreState>((set) => ({
  // Auth state
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,

  // Navigation state
  currentView: 'dashboard',

  // Selection state
  selectedClassId: null,
  selectedStudentId: null,
  selectedExamId: null,

  // Auth actions
  login: (user, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, token, currentView: 'dashboard', selectedStudentId: null });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({
      user: null,
      token: null,
      currentView: 'dashboard',
      selectedClassId: null,
      selectedStudentId: null,
      selectedExamId: null,
    });
  },

  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },

  // Navigation actions
  navigate: (view) => {
    // Only clear student/exam selection when navigating to non-detail pages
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
}));
