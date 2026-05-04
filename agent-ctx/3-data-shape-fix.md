# Task 3 - Data Shape Fix Agent

## Work Record

### Issues Fixed

#### 1. `/api/exams/route.ts` - GET & POST
- **Problem**: API returned raw Prisma objects with nested `subject`, `class`, `_count.marks`. Frontend expected flat `ExamItem` with `status` (derived), `subject` (string), `className` (string), `classId`.
- **Fix**: Added `deriveStatus()` function that compares exam date to today (COMPLETED/IN_PROGRESS/UPCOMING). Mapped all exam results to flat objects with `subject: exam.subject.name`, `className: \`${exam.class.name} - ${exam.class.section}\``, `totalStudents: exam._count.marks`.

#### 2. `/api/students/[id]/route.ts` - GET
- **Problem**: API returned raw Prisma data with `attendance.percentage`, nested `marks` array (each with `exam -> subject`), and raw `feePayments` array.
- **Fix**: 
  - Renamed `percentage` → `percent` in attendance object
  - Flattened `marks` to `recentMarks` with `{ examName, subject, marksObtained, maxMarks, grade, date }`
  - Aggregated `feePayments` into `feeStatus: { total, paid, unpaid, status }`
  - Added `className` as formatted string and `parentName/parentPhone/parentEmail`

#### 3. `/api/attendance/route.ts` - GET
- **Problem**: API only queried existing attendance records. If no records existed for a date, empty array was returned. Frontend expected ALL students in the class with their status.
- **Fix**: Changed to fetch all active students in the class, then merge with existing attendance records. Default status is `PRESENT`. Returns `{ classId, className, date, students: [...] }`.

#### 4. `ExamList.tsx`
- **Problem 1**: `exam.status.replace('_', ' ')` crashed when status was undefined.
- **Fix**: Changed to `(exam.status || 'COMPLETED').replace(/_/g, ' ')`.
- **Problem 2**: Class filter compared `className` ("Class 10 - A") with `classFilter` ("Class 10-A") — string mismatch.
- **Fix**: Changed filter to use `classId` comparison. Updated `<SelectItem value={c.id}>` instead of `${c.name}-${c.section}`.

#### 5. `AttendanceMarking.tsx`
- **Problem**: Component expected `StudentAttendanceItem[]` directly from API, but new API returns `{ classId, className, date, students: [...] }`.
- **Fix**: Updated `fetchStudents` to extract `data.students` and map `studentId` → `id`.

### Verification
- `bun run lint` passes with 0 errors
- Dev server compiles successfully
