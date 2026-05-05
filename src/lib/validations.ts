/**
 * Zod validation schemas for API input validation
 * Production-ready server-side validation
 */

import { z } from 'zod';

// ─── Auth Schemas ───

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(100, 'Password too long'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long'),
});

// ─── Student Schemas ───

export const createStudentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name too long'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  classId: z.string().min(1, 'Class is required'),
  rollNo: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  dateOfBirth: z.string().optional(),
  parentName: z.string().optional(),
  parentPhone: z.string().optional(),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
});

// ─── Attendance Schemas ───

export const markAttendanceSchema = z.object({
  classId: z.string().min(1, 'Class ID is required'),
  date: z.string().min(1, 'Date is required'),
  records: z.array(z.object({
    studentId: z.string().min(1, 'Student ID is required'),
    status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']),
  })).min(1, 'At least one attendance record is required'),
});

// ─── Exam Schemas ───

export const createExamSchema = z.object({
  name: z.string().min(2, 'Exam name is required').max(100),
  classId: z.string().min(1, 'Class is required'),
  subjectId: z.string().min(1, 'Subject is required'),
  date: z.string().min(1, 'Date is required'),
  maxMarks: z.number().positive('Max marks must be positive').max(1000),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED']).optional(),
});

export const markEntrySchema = z.object({
  records: z.array(z.object({
    studentId: z.string().min(1),
    marks: z.number().min(0).optional(),
  })),
});

// ─── Fee Schemas ───

export const createFeeStructureSchema = z.object({
  classId: z.string().min(1, 'Class is required'),
  feeType: z.enum(['TUITION', 'EXAM', 'TRANSPORT', 'LIBRARY', 'LAB', 'SPORTS', 'OTHER']),
  amount: z.number().positive('Amount must be positive').max(1000000),
  dueDate: z.string().optional(),
  description: z.string().optional(),
});

export const markFeePaidSchema = z.object({
  paymentId: z.string().min(1, 'Payment ID is required'),
  amount: z.number().positive('Amount must be positive'),
  paymentMethod: z.enum(['CASH', 'CHEQUE', 'ONLINE', 'UPI', 'CARD']).optional(),
  referenceNo: z.string().optional(),
});

// ─── Notice Schemas ───

export const createNoticeSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  content: z.string().min(10, 'Content must be at least 10 characters').max(5000),
  priority: z.enum(['URGENT', 'HIGH', 'MEDIUM', 'LOW']).optional(),
  audience: z.enum(['ALL', 'STUDENTS', 'PARENTS', 'TEACHERS', 'ADMIN']).optional(),
});

// ─── Homework Schemas ───

export const createHomeworkSchema = z.object({
  title: z.string().min(2, 'Title is required').max(200),
  description: z.string().optional(),
  classId: z.string().min(1, 'Class is required'),
  subjectId: z.string().min(1, 'Subject is required'),
  dueDate: z.string().min(1, 'Due date is required'),
});

// ─── Leave Schemas ───

export const createLeaveSchema = z.object({
  studentId: z.string().optional(), // Optional for student (auto-fill), required for parent
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  reason: z.string().min(5, 'Please provide a reason').max(1000),
}).refine(
  (data) => !data.startDate || !data.endDate || data.startDate <= data.endDate,
  { message: 'End date must be after start date', path: ['endDate'] }
);

// ─── Transport Schemas ───

export const createRouteSchema = z.object({
  name: z.string().min(2, 'Route name is required').max(100),
  busNumber: z.string().min(1, 'Bus number is required').max(20),
  driverName: z.string().min(2, 'Driver name is required').max(100),
  driverPhone: z.string().min(10, 'Valid phone number required').max(15),
  capacity: z.number().positive('Capacity must be positive').max(100),
  vehicleType: z.enum(['BUS', 'VAN', 'AUTO']).optional(),
});

// ─── Library Schemas ───

export const addBookSchema = z.object({
  title: z.string().min(2, 'Title is required').max(200),
  author: z.string().min(2, 'Author is required').max(100),
  isbn: z.string().optional(),
  category: z.enum(['FICTION', 'NON_FICTION', 'REFERENCE', 'TEXTBOOK', 'MAGAZINE']).optional(),
  totalCopies: z.number().positive('Must have at least 1 copy').max(1000),
  publisher: z.string().optional(),
  publishedYear: z.number().int().min(1900).max(new Date().getFullYear() + 1).optional(),
  shelfLocation: z.string().optional(),
});

export const issueBookSchema = z.object({
  bookId: z.string().min(1, 'Book ID is required'),
  studentId: z.string().min(1, 'Student ID is required'),
  dueDate: z.string().min(1, 'Due date is required'),
});

// ─── Calendar Schemas ───

export const createEventSchema = z.object({
  title: z.string().min(2, 'Title is required').max(200),
  description: z.string().optional(),
  eventType: z.enum(['HOLIDAY', 'EXAM', 'EVENT', 'MEETING', 'OTHER']).optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  isAllDay: z.boolean().optional(),
  color: z.string().optional(),
});

// ─── Validation Helper ───

/**
 * Validate request body against a Zod schema
 * Returns { data, error } where data is the parsed body or error is a message
 */
export function validateBody<T>(schema: z.ZodSchema<T>, body: unknown): {
  data: T | null;
  error: string | null;
} {
  const result = schema.safeParse(body);
  if (!result.success) {
    const firstError = result.error.errors[0];
    return {
      data: null,
      error: firstError?.message || 'Invalid input data',
    };
  }
  return { data: result.data, error: null };
}
