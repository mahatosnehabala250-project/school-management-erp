'use client';

import { useStore, UserRole } from '@/store';
import Header from './Header';
import MobileNav from './MobileNav';
import Sidebar from './Sidebar';

// Dashboard views
import AdminDashboard from '@/components/dashboard/AdminDashboard';
import TeacherDashboard from '@/components/dashboard/TeacherDashboard';
import ParentDashboard from '@/components/dashboard/ParentDashboard';
import StudentDashboard from '@/components/dashboard/StudentDashboard';

// Module views
import StudentList from '@/components/students/StudentList';
import StudentProfile from '@/components/students/StudentProfile';
import AttendanceMarking from '@/components/attendance/AttendanceMarking';
import AttendanceHistory from '@/components/attendance/AttendanceHistory';
import AttendanceSummary from '@/components/attendance/AttendanceSummary';
import ExamList from '@/components/exams/ExamList';
import MarkEntry from '@/components/exams/MarkEntry';
import ReportCard from '@/components/exams/ReportCard';
import FeeDashboard from '@/components/fees/FeeDashboard';
import FeePaymentList from '@/components/fees/FeePaymentList';
import FeeStructureList from '@/components/fees/FeeStructureList';
import NoticeBoard from '@/components/notices/NoticeBoard';
import HomeworkBoard from '@/components/homework/HomeworkBoard';
import TimetableView from '@/components/timetable/TimetableView';
import ProfilePage from '@/components/profile/ProfilePage';
import LeaveBoard from '@/components/leaves/LeaveBoard';
import CalendarView from '@/components/calendar/CalendarView';
import TeacherList from '@/components/teachers/TeacherList';
import SettingsPage from '@/components/settings/SettingsPage';
import TransportPage from '@/components/transport/TransportPage';
import LibraryPage from '@/components/library/LibraryPage';
import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard';
import ChatPage from '@/components/messages/ChatPage';
import EventsPage from '@/components/events/EventsPage';
import NotificationTemplates from '@/components/settings/NotificationTemplates';
import AIAssistantPage from '@/components/ai-assistant/AIAssistantPage';

import { Skeleton } from '@/components/ui/skeleton';

function ViewRenderer() {
  const { currentView, user } = useStore();

  if (!user) return null;

  // Dashboard
  if (currentView === 'dashboard') {
    switch (user.role) {
      case 'ADMIN': return <AdminDashboard />;
      case 'TEACHER': return <TeacherDashboard />;
      case 'PARENT': return <ParentDashboard />;
      case 'STUDENT': return <StudentDashboard />;
    }
  }

  // Students
  if (currentView === 'students') return <StudentList />;
  if (currentView === 'student-profile') return <StudentProfile />;

  // Attendance
  if (currentView === 'attendance') return <AttendanceMarking />;
  if (currentView === 'attendance-history') return <AttendanceHistory />;
  if (currentView === 'attendance-summary') return <AttendanceSummary />;

  // Exams
  if (currentView === 'exams') return <ExamList />;
  if (currentView === 'exam-marks') return <MarkEntry />;
  if (currentView === 'report-card') return <ReportCard />;

  // Fees
  if (currentView === 'fees') return <FeeDashboard />;
  if (currentView === 'fee-payments') return <FeePaymentList />;
  if (currentView === 'fee-structures') return <FeeStructureList />;

  // Teachers / Staff
  if (currentView === 'teachers') return <TeacherList />;

  // Notices
  if (currentView === 'notices') return <NoticeBoard />;

  // Homework
  if (currentView === 'homework') return <HomeworkBoard />;

  // Timetable
  if (currentView === 'timetable') return <TimetableView />;

  // Profile
  if (currentView === 'profile') return <ProfilePage />;

  // Leaves
  if (currentView === 'leaves') return <LeaveBoard />;

  // Calendar
  if (currentView === 'calendar') return <CalendarView />;

  // Settings
  if (currentView === 'settings') return <SettingsPage />;

  // Transport
  if (currentView === 'transport') return <TransportPage />;

  // Library
  if (currentView === 'library') return <LibraryPage />;

  // Messages
  if (currentView === 'messages') return <ChatPage />;

  // Events
  if (currentView === 'events') return <EventsPage />;

  // AI Assistant
  if (currentView === 'ai-assistant') return <AIAssistantPage />;

  // Notification Templates
  if (currentView === 'notification-templates') return <NotificationTemplates />;

  // Analytics
  if (currentView === 'analytics') return <AnalyticsDashboard />

  return (
    <div className="flex items-center justify-center p-8">
      <p className="text-gray-500 dark:text-gray-400">Page not found</p>
    </div>
  );
}

export default function AppShell() {
  const { user } = useStore();

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Header />
      <div className="flex-1 flex">
        <Sidebar />
        <main className="flex-1 md:ml-64 pb-20 md:pb-6">
          <div className="p-4 md:p-6">
            <ViewRenderer />
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
