import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

// ─── Configuration ──────────────────────────────────────────────────
const SUPABASE_URL = 'https://terigclpzmwyqraplwmd.supabase.co';
const SUPABASE_SERVICE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlcmlnY2xwem13eXFyYXBsd21kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Nzk1NjAwOSwiZXhwIjoyMDkzNTMyMDA5fQ.3cxdpo1bQQE5wlOCer2grhvKvxSe8Va6T1DE81SkNhA';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { persistSession: false },
});

// ─── Helpers ────────────────────────────────────────────────────────
function uuid(): string {
  return crypto.randomUUID();
}

function now(): string {
  return new Date().toISOString();
}

async function hashPwd(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

function check(label: string, result: { error: any; data: any }) {
  if (result.error) {
    console.error(`❌ ${label} failed:`, JSON.stringify(result.error, null, 2));
    throw result.error;
  }
  const count = Array.isArray(result.data) ? result.data.length : (result.data ? 1 : 0);
  console.log(`  ✅ ${label}: ${count} row(s)`);
}

// ─── Cleanup (delete all rows from all tables, child-first) ────────
const DELETE_ORDER = [
  'Message', 'BookIssue', 'TransportAssignment', 'LeaveRequest',
  'CalendarEvent', 'Attendance', 'Mark', 'Exam', 'FeePayment',
  'FeeStructure', 'Notice', 'ClassSubject', 'TeacherClassAssignment',
  'Homework', 'TimetableSlot', 'StudentProfile', 'ParentProfile',
  'TeacherProfile', 'User', 'Book', 'TransportRoute', 'Subject',
  'Class', 'SchoolEvent', 'NotificationTemplate',
];

async function cleanup() {
  console.log('🧹 Cleaning existing data...\n');
  for (const table of DELETE_ORDER) {
    const { error } = await supabase.from(table).delete().neq('id', '___never___');
    if (error) console.warn(`  ⚠️  ${table} cleanup: ${error.message}`);
    else console.log(`  🧹 ${table} cleared`);
  }
  console.log('');
}

// ─── Seed Script ────────────────────────────────────────────────────
async function seed() {
  await cleanup();
  console.log('🌱 Seeding Supabase PostgreSQL database...\n');

  const ts = now(); // common timestamp for createdAt/updatedAt

  // ──────────────────────────────────────────────────────────────────
  // 1. Classes (3)
  // ──────────────────────────────────────────────────────────────────
  const classIds = [uuid(), uuid(), uuid()];
  console.log('📦 Seeding Classes...');
  check('Classes', await supabase.from('Class').insert([
    { id: classIds[0], name: 'Class 8', section: 'A', grade: 8, room: 'Room 101', createdAt: ts, updatedAt: ts },
    { id: classIds[1], name: 'Class 9', section: 'A', grade: 9, room: 'Room 201', createdAt: ts, updatedAt: ts },
    { id: classIds[2], name: 'Class 10', section: 'A', grade: 10, room: 'Room 301', createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 2. Subjects (5)
  // ──────────────────────────────────────────────────────────────────
  const subjectIds = [uuid(), uuid(), uuid(), uuid(), uuid()];
  console.log('📦 Seeding Subjects...');
  check('Subjects', await supabase.from('Subject').insert([
    { id: subjectIds[0], name: 'Mathematics', code: 'MATH', createdAt: ts },
    { id: subjectIds[1], name: 'Science', code: 'SCI', createdAt: ts },
    { id: subjectIds[2], name: 'English', code: 'ENG', createdAt: ts },
    { id: subjectIds[3], name: 'Hindi', code: 'HIN', createdAt: ts },
    { id: subjectIds[4], name: 'Social Studies', code: 'SST', createdAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 3. ClassSubjects (15 = 3 classes × 5 subjects)
  // ──────────────────────────────────────────────────────────────────
  const classSubjectRows: any[] = [];
  for (const cid of classIds) {
    for (const sid of subjectIds) {
      classSubjectRows.push({ id: uuid(), classId: cid, subjectId: sid, createdAt: ts });
    }
  }
  console.log('📦 Seeding ClassSubjects...');
  check('ClassSubjects', await supabase.from('ClassSubject').insert(classSubjectRows));

  // ──────────────────────────────────────────────────────────────────
  // 4. Users (14)
  // ──────────────────────────────────────────────────────────────────
  const adminPass = await hashPwd('admin123');
  const teacherPass = await hashPwd('teacher123');
  const parentPass = await hashPwd('parent123');
  const studentPass = await hashPwd('student123');

  const adminUserId = uuid();
  const teacher1UserId = uuid();
  const teacher2UserId = uuid();
  const parent1UserId = uuid();
  const parent2UserId = uuid();
  const parent3UserId = uuid();
  const parent4UserId = uuid();
  const student1UserId = uuid();
  const student2UserId = uuid();
  const student3UserId = uuid();
  const student4UserId = uuid();
  const student5UserId = uuid();
  const student6UserId = uuid();
  const student7UserId = uuid();
  const student8UserId = uuid();

  console.log('📦 Seeding Users...');
  check('Users', await supabase.from('User').insert([
    // Admin
    { id: adminUserId, email: 'admin@school.com', password: adminPass, name: 'Dr. Rajesh Kumar', phone: '+91 98765 43210', role: 'ADMIN', createdAt: ts, updatedAt: ts },
    // Teachers
    { id: teacher1UserId, email: 'priya@school.com', password: teacherPass, name: 'Priya Sharma', phone: '+91 98765 43211', role: 'TEACHER', createdAt: ts, updatedAt: ts },
    { id: teacher2UserId, email: 'amit@school.com', password: teacherPass, name: 'Amit Verma', phone: '+91 98765 43212', role: 'TEACHER', createdAt: ts, updatedAt: ts },
    // Parents
    { id: parent1UserId, email: 'suresh@mail.com', password: parentPass, name: 'Suresh Patel', phone: '+91 87654 32100', role: 'PARENT', createdAt: ts, updatedAt: ts },
    { id: parent2UserId, email: 'meena@mail.com', password: parentPass, name: 'Meena Devi', phone: '+91 87654 32101', role: 'PARENT', createdAt: ts, updatedAt: ts },
    { id: parent3UserId, email: 'vikram@mail.com', password: parentPass, name: 'Vikram Singh', phone: '+91 87654 32102', role: 'PARENT', createdAt: ts, updatedAt: ts },
    { id: parent4UserId, email: 'anita@mail.com', password: parentPass, name: 'Anita Joshi', phone: '+91 87654 32103', role: 'PARENT', createdAt: ts, updatedAt: ts },
    // Students
    { id: student1UserId, email: 'adm001@school.com', password: studentPass, name: 'Aarav Patel', role: 'STUDENT', createdAt: ts, updatedAt: ts },
    { id: student2UserId, email: 'adm002@school.com', password: studentPass, name: 'Priya Patel', role: 'STUDENT', createdAt: ts, updatedAt: ts },
    { id: student3UserId, email: 'adm003@school.com', password: studentPass, name: 'Rohit Kumar', role: 'STUDENT', createdAt: ts, updatedAt: ts },
    { id: student4UserId, email: 'adm004@school.com', password: studentPass, name: 'Sneha Kumari', role: 'STUDENT', createdAt: ts, updatedAt: ts },
    { id: student5UserId, email: 'adm005@school.com', password: studentPass, name: 'Arjun Singh', role: 'STUDENT', createdAt: ts, updatedAt: ts },
    { id: student6UserId, email: 'adm006@school.com', password: studentPass, name: 'Kavya Sharma', role: 'STUDENT', createdAt: ts, updatedAt: ts },
    { id: student7UserId, email: 'adm007@school.com', password: studentPass, name: 'Rahul Joshi', role: 'STUDENT', createdAt: ts, updatedAt: ts },
    { id: student8UserId, email: 'adm008@school.com', password: studentPass, name: 'Neha Joshi', role: 'STUDENT', createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 5. TeacherProfiles (2)
  // ──────────────────────────────────────────────────────────────────
  const teacher1ProfileId = uuid();
  const teacher2ProfileId = uuid();
  console.log('📦 Seeding TeacherProfiles...');
  check('TeacherProfiles', await supabase.from('TeacherProfile').insert([
    { id: teacher1ProfileId, userId: teacher1UserId, employeeId: 'TCH001', qualification: 'M.Sc Mathematics, B.Ed', specialization: 'Mathematics', createdAt: ts, updatedAt: ts },
    { id: teacher2ProfileId, userId: teacher2UserId, employeeId: 'TCH002', qualification: 'M.A English, B.Ed', specialization: 'English', createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 6. ParentProfiles (4)
  // ──────────────────────────────────────────────────────────────────
  const parent1ProfileId = uuid();
  const parent2ProfileId = uuid();
  const parent3ProfileId = uuid();
  const parent4ProfileId = uuid();
  console.log('📦 Seeding ParentProfiles...');
  check('ParentProfiles', await supabase.from('ParentProfile').insert([
    { id: parent1ProfileId, userId: parent1UserId, occupation: 'Business Owner', address: '45 MG Road', createdAt: ts, updatedAt: ts },
    { id: parent2ProfileId, userId: parent2UserId, occupation: 'Teacher', address: '78 Lake View', createdAt: ts, updatedAt: ts },
    { id: parent3ProfileId, userId: parent3UserId, occupation: 'Engineer', address: '12 Park Street', createdAt: ts, updatedAt: ts },
    { id: parent4ProfileId, userId: parent4UserId, occupation: 'Doctor', address: '90 Hill Road', createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 7. StudentProfiles (8)
  // ──────────────────────────────────────────────────────────────────
  // studentInfo: { adm, roll, gender, dob, cls (classIds index), par (parentProfileIds index) }
  const studentInfo = [
    { userId: student1UserId, adm: 'ADM001', roll: '1', gender: 'MALE', dob: '2010-05-15', cls: 0, par: 0 },
    { userId: student2UserId, adm: 'ADM002', roll: '2', gender: 'FEMALE', dob: '2010-08-22', cls: 0, par: 0 },
    { userId: student3UserId, adm: 'ADM003', roll: '1', gender: 'MALE', dob: '2009-03-10', cls: 1, par: 1 },
    { userId: student4UserId, adm: 'ADM004', roll: '2', gender: 'FEMALE', dob: '2009-11-05', cls: 1, par: 1 },
    { userId: student5UserId, adm: 'ADM005', roll: '1', gender: 'MALE', dob: '2008-01-20', cls: 2, par: 2 },
    { userId: student6UserId, adm: 'ADM006', roll: '2', gender: 'FEMALE', dob: '2008-07-14', cls: 2, par: 2 },
    { userId: student7UserId, adm: 'ADM007', roll: '3', gender: 'MALE', dob: '2008-12-03', cls: 2, par: 3 },
    { userId: student8UserId, adm: 'ADM008', roll: '4', gender: 'FEMALE', dob: '2010-04-18', cls: 0, par: 3 },
  ];
  const parentProfileIds = [parent1ProfileId, parent2ProfileId, parent3ProfileId, parent4ProfileId];
  const studentProfileIds = studentInfo.map(() => uuid());

  console.log('📦 Seeding StudentProfiles...');
  check('StudentProfiles', await supabase.from('StudentProfile').insert(
    studentInfo.map((s, i) => ({
      id: studentProfileIds[i],
      userId: s.userId,
      admissionNo: s.adm,
      rollNumber: s.roll,
      dateOfBirth: new Date(s.dob).toISOString(),
      gender: s.gender,
      classId: classIds[s.cls],
      parentId: parentProfileIds[s.par],
      createdAt: ts,
      updatedAt: ts,
    }))
  ));

  // ──────────────────────────────────────────────────────────────────
  // 8. TeacherClassAssignments (4)
  // ──────────────────────────────────────────────────────────────────
  console.log('📦 Seeding TeacherClassAssignments...');
  check('TeacherClassAssignments', await supabase.from('TeacherClassAssignment').insert([
    { id: uuid(), teacherId: teacher1ProfileId, classId: classIds[0], isClassTeacher: true, createdAt: ts },
    { id: uuid(), teacherId: teacher1ProfileId, classId: classIds[2], isClassTeacher: false, createdAt: ts },
    { id: uuid(), teacherId: teacher2ProfileId, classId: classIds[1], isClassTeacher: true, createdAt: ts },
    { id: uuid(), teacherId: teacher2ProfileId, classId: classIds[0], isClassTeacher: false, createdAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 9. Attendance (last 10 weekdays × 8 students)
  // ──────────────────────────────────────────────────────────────────
  const attendanceRows: any[] = [];
  const today = new Date();
  let dayCount = 0;
  for (let i = 0; i < 20 && dayCount < 10; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    dayCount++;
    const dateStr = new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
    for (const spId of studentProfileIds) {
      const rand = Math.random();
      attendanceRows.push({
        id: uuid(),
        studentId: spId,
        date: dateStr,
        status: rand > 0.15 ? 'PRESENT' : rand > 0.05 ? 'LATE' : 'ABSENT',
        markedBy: teacher1UserId,
        createdAt: ts,
      });
    }
  }
  console.log('📦 Seeding Attendance...');
  check('Attendance', await supabase.from('Attendance').insert(attendanceRows));

  // ──────────────────────────────────────────────────────────────────
  // 10. Exams (3 classes × 2 exams × 5 subjects = 30)
  // ──────────────────────────────────────────────────────────────────
  // Map class → student profile IDs
  const classStudents: Record<string, string[]> = {};
  studentInfo.forEach((s, i) => {
    const cid = classIds[s.cls];
    if (!classStudents[cid]) classStudents[cid] = [];
    classStudents[cid].push(studentProfileIds[i]);
  });

  const examIds: string[] = [];
  const markRows: any[] = [];

  for (let ci = 0; ci < classIds.length; ci++) {
    const cid = classIds[ci];
    const cStudents = classStudents[cid] || [];
    for (const examDef of [
      { name: 'Mid-Term 2025', type: 'MIDTERM', max: 100 },
      { name: 'Unit Test 1', type: 'UNIT_TEST', max: 25 },
    ]) {
      for (let si = 0; si < subjectIds.length; si++) {
        const eid = uuid();
        examIds.push(eid);
        // Marks for each student
        for (const spId of cStudents) {
          const marks = Math.min(
            Math.floor(Math.random() * examDef.max * 0.5) + Math.floor(examDef.max * 0.4),
            examDef.max
          );
          markRows.push({
            id: uuid(),
            examId: eid,
            studentId: spId,
            marksObtained: marks,
            remarks: 'Good',
            createdAt: ts,
            updatedAt: ts,
          });
        }
      }
    }
  }

  // Build exam insert rows
  const examInsertRows: any[] = [];
  let examIdx = 0;
  for (let ci = 0; ci < classIds.length; ci++) {
    for (const examDef of [
      { name: 'Mid-Term 2025', type: 'MIDTERM', max: 100 },
      { name: 'Unit Test 1', type: 'UNIT_TEST', max: 25 },
    ]) {
      for (let si = 0; si < subjectIds.length; si++) {
        examInsertRows.push({
          id: examIds[examIdx],
          name: examDef.name,
          type: examDef.type,
          classId: classIds[ci],
          subjectId: subjectIds[si],
          date: '2025-01-15T00:00:00.000Z',
          maxMarks: examDef.max,
          createdAt: ts,
          updatedAt: ts,
        });
        examIdx++;
      }
    }
  }

  console.log('📦 Seeding Exams...');
  check('Exams', await supabase.from('Exam').insert(examInsertRows));

  console.log('📦 Seeding Marks...');
  check('Marks', await supabase.from('Mark').insert(markRows));

  // ──────────────────────────────────────────────────────────────────
  // 11. FeeStructures (6 = 3 classes × 2 fees)
  // ──────────────────────────────────────────────────────────────────
  const feeStructureRows: any[] = [];
  const feeStructureIds: string[] = [];
  for (const cid of classIds) {
    for (const fee of [
      { name: 'Tuition Fee', amount: 5000, frequency: 'MONTHLY' },
      { name: 'Lab Fee', amount: 1000, frequency: 'MONTHLY' },
    ]) {
      const fid = uuid();
      feeStructureIds.push(fid);
      feeStructureRows.push({
        id: fid,
        name: fee.name,
        classId: cid,
        amount: fee.amount,
        frequency: fee.frequency,
        createdAt: ts,
        updatedAt: ts,
      });
    }
  }
  console.log('📦 Seeding FeeStructures...');
  check('FeeStructures', await supabase.from('FeeStructure').insert(feeStructureRows));

  // ──────────────────────────────────────────────────────────────────
  // 12. FeePayments (16 = 8 students × 2 fees each)
  // ──────────────────────────────────────────────────────────────────
  const feePaymentRows: any[] = [];
  studentInfo.forEach((s, i) => {
    const cid = classIds[s.cls];
    const studentFeeIds = feeStructureIds.filter((_, fi) => {
      const fci = Math.floor(fi / 2); // class index for this fee structure
      return classIds[fci] === cid;
    });
    for (const fid of studentFeeIds) {
      const fee = feeStructureRows.find(f => f.id === fid)!;
      const status = Math.random() > 0.3 ? 'PAID' : 'UNPAID';
      feePaymentRows.push({
        id: uuid(),
        studentId: studentProfileIds[i],
        feeStructureId: fid,
        amount: fee.amount,
        dueDate: '2025-02-15T00:00:00.000Z',
        paidDate: status === 'PAID' ? '2025-02-15T00:00:00.000Z' : null,
        status,
        paymentMethod: status === 'PAID' ? 'CASH' : null,
        receiptNo: status === 'PAID' ? `RCP${Math.floor(Math.random() * 10000)}` : null,
        createdAt: ts,
        updatedAt: ts,
      });
    }
  });
  console.log('📦 Seeding FeePayments...');
  check('FeePayments', await supabase.from('FeePayment').insert(feePaymentRows));

  // ──────────────────────────────────────────────────────────────────
  // 13. Notices (6)
  // ──────────────────────────────────────────────────────────────────
  const noticeData = [
    { title: 'Welcome to New Academic Year!', content: 'We are excited to welcome all students and parents to the 2025-26 academic year. Classes begin on April 1st.', priority: 'HIGH', targetAudience: 'ALL' },
    { title: 'Parent-Teacher Meeting', content: 'The monthly PTM is scheduled for Saturday, March 15th from 10:00 AM to 1:00 PM. All parents are requested to attend.', priority: 'MEDIUM', targetAudience: 'PARENTS' },
    { title: 'Annual Sports Day', content: 'Annual Sports Day will be held on March 20th. All students must report by 8:00 AM in sports uniform.', priority: 'MEDIUM', targetAudience: 'ALL' },
    { title: 'Holiday Notice - Holi', content: 'School will remain closed on March 14th and 15th for Holi celebrations.', priority: 'HIGH', targetAudience: 'ALL' },
    { title: 'Fee Payment Reminder', content: 'Parents are reminded to pay the pending fees for February before March 10th to avoid late charges.', priority: 'URGENT', targetAudience: 'PARENTS' },
    { title: 'Science Exhibition', content: 'The annual Science Exhibition will be held on March 25th. Submit project ideas to your class teacher by March 18th.', priority: 'MEDIUM', targetAudience: 'ALL' },
  ];
  console.log('📦 Seeding Notices...');
  check('Notices', await supabase.from('Notice').insert(
    noticeData.map(n => ({
      id: uuid(),
      title: n.title,
      content: n.content,
      priority: n.priority,
      targetAudience: n.targetAudience,
      authorId: adminUserId,
      createdAt: ts,
      updatedAt: ts,
    }))
  ));

  // ──────────────────────────────────────────────────────────────────
  // 14. LeaveRequests (5)
  // ──────────────────────────────────────────────────────────────────
  console.log('📦 Seeding LeaveRequests...');
  check('LeaveRequests', await supabase.from('LeaveRequest').insert([
    { id: uuid(), studentId: studentProfileIds[0], startDate: '2025-03-10T00:00:00.000Z', endDate: '2025-03-11T00:00:00.000Z', reason: 'Family function - attending cousin wedding', status: 'APPROVED', approvedBy: adminUserId, approvedAt: '2025-03-08T00:00:00.000Z', createdAt: ts, updatedAt: ts },
    { id: uuid(), studentId: studentProfileIds[2], startDate: '2025-03-15T00:00:00.000Z', endDate: '2025-03-16T00:00:00.000Z', reason: 'Medical appointment - dental checkup', status: 'APPROVED', approvedBy: teacher1UserId, approvedAt: '2025-03-13T00:00:00.000Z', createdAt: ts, updatedAt: ts },
    { id: uuid(), studentId: studentProfileIds[4], startDate: '2025-03-20T00:00:00.000Z', endDate: '2025-03-22T00:00:00.000Z', reason: 'Going out of station for family emergency', status: 'REJECTED', approvedBy: adminUserId, approvedAt: '2025-03-19T00:00:00.000Z', createdAt: ts, updatedAt: ts },
    { id: uuid(), studentId: studentProfileIds[1], startDate: '2025-03-25T00:00:00.000Z', endDate: '2025-03-26T00:00:00.000Z', reason: 'Fever and cold - advised rest by doctor', status: 'PENDING', approvedBy: null, approvedAt: null, createdAt: ts, updatedAt: ts },
    { id: uuid(), studentId: studentProfileIds[6], startDate: '2025-03-28T00:00:00.000Z', endDate: '2025-03-29T00:00:00.000Z', reason: 'Attending sibling graduation ceremony', status: 'PENDING', approvedBy: null, approvedAt: null, createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 15. CalendarEvents (8)
  // ──────────────────────────────────────────────────────────────────
  const calendarData = [
    { title: 'Republic Day', description: 'National holiday - flag hoisting and cultural program in school', eventType: 'HOLIDAY', startDate: '2025-01-26', endDate: '2025-01-26', color: '#EF4444' },
    { title: 'Annual Sports Day', description: 'Inter-house athletics and sports competition on school grounds', eventType: 'EVENT', startDate: '2025-02-15', endDate: '2025-02-15', color: '#3B82F6' },
    { title: 'Annual Day Celebration', description: 'Cultural program, prize distribution, and chief guest address', eventType: 'EVENT', startDate: '2025-03-20', endDate: '2025-03-20', color: '#8B5CF6' },
    { title: 'Parent-Teacher Meeting', description: 'Monthly PTM to discuss student progress and upcoming exams', eventType: 'MEETING', startDate: '2025-06-14', endDate: '2025-06-14', color: '#F59E0B' },
    { title: 'Mid-Term Examinations', description: 'Mid-term exams for all classes - Hindi, English, Maths, Science, SST', eventType: 'EXAM', startDate: '2025-07-10', endDate: '2025-07-18', color: '#EF4444' },
    { title: 'Summer Vacation', description: 'School closes for summer break. Reopens on July 1st.', eventType: 'HOLIDAY', startDate: '2025-05-01', endDate: '2025-06-30', color: '#10B981' },
    { title: 'Diwali Vacation', description: 'School closed for Diwali celebrations. Happy Diwali!', eventType: 'HOLIDAY', startDate: '2025-10-18', endDate: '2025-10-25', color: '#F97316' },
    { title: 'Independence Day', description: 'Independence Day celebration - flag hoisting, patriotic songs, and speeches', eventType: 'HOLIDAY', startDate: '2025-08-15', endDate: '2025-08-15', color: '#EF4444' },
  ];
  console.log('📦 Seeding CalendarEvents...');
  check('CalendarEvents', await supabase.from('CalendarEvent').insert(
    calendarData.map(e => ({
      id: uuid(),
      title: e.title,
      description: e.description,
      eventType: e.eventType,
      startDate: new Date(e.startDate).toISOString(),
      endDate: new Date(e.endDate).toISOString(),
      isAllDay: true,
      color: e.color,
      createdAt: ts,
      updatedAt: ts,
    }))
  ));

  // ──────────────────────────────────────────────────────────────────
  // 16. Homework (15 = 3 classes × 5 subjects)
  // ──────────────────────────────────────────────────────────────────
  const homeworkDefs = [
    { title: 'Quadratic Equations Practice', desc: 'Solve all problems from Exercise 5.3. Show all working steps clearly.' },
    { title: 'Chemical Reactions Worksheet', desc: 'Complete the balanced equations worksheet. Identify reaction types.' },
    { title: 'Essay Writing Assignment', desc: 'Write a 500-word essay on "The Impact of Technology on Education".' },
    { title: 'Hindi Nibandh', desc: 'Write a nibandh on "मेरा प्रिय त्योहार" (Minimum 300 words).' },
    { title: 'Map Work - India', desc: 'Mark all major rivers, mountain ranges, and capitals on the outline map of India.' },
    { title: 'Linear Equations', desc: 'Solve the system of linear equations from the worksheet. Use both substitution and elimination methods.' },
    { title: 'Physics - Light Chapter', desc: 'Draw ray diagrams for convex and concave lenses. Label all points.' },
    { title: 'Shakespeare - Merchant of Venice', desc: 'Read Act 3 Scene 2 and answer the comprehension questions given.' },
    { title: 'Hindi Grammar - Sandhi', desc: 'Complete the Sandhi exercises on pages 45-47 of the textbook.' },
    { title: 'History - French Revolution', desc: 'Write a timeline of major events of the French Revolution with brief descriptions.' },
    { title: 'Trigonometry Problems', desc: 'Solve the trigonometry identity proofs from Exercise 8.2. Verify each step.' },
    { title: 'Biology - Life Processes', desc: 'Draw and label the human digestive system. Write a short note on each organ.' },
    { title: 'Letter Writing', desc: 'Write a formal letter to the editor about water conservation in your city.' },
    { title: 'Hindi Poem Analysis', desc: 'Analyze the poem "तुलसीदास" and write the central idea in your own words.' },
    { title: 'Geography - Climate Zones', desc: 'Create a chart comparing the climate zones of India with temperature and rainfall data.' },
  ];

  const homeworkRows: any[] = [];
  let hwIdx = 0;
  for (const cid of classIds) {
    for (const sid of subjectIds) {
      homeworkRows.push({
        id: uuid(),
        classId: cid,
        subjectId: sid,
        title: homeworkDefs[hwIdx].title,
        description: homeworkDefs[hwIdx].desc,
        dueDate: '2025-04-10T00:00:00.000Z',
        createdBy: teacher1UserId,
        createdAt: ts,
        isActive: true,
      });
      hwIdx++;
    }
  }
  console.log('📦 Seeding Homework...');
  check('Homework', await supabase.from('Homework').insert(homeworkRows));

  // ──────────────────────────────────────────────────────────────────
  // 17. TimetableSlots (90 = 3 classes × 5 days × 6 periods)
  // ──────────────────────────────────────────────────────────────────
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const periods = [
    { start: '08:00', end: '08:45' },
    { start: '08:45', end: '09:30' },
    { start: '09:45', end: '10:30' },
    { start: '10:30', end: '11:15' },
    { start: '11:30', end: '12:15' },
    { start: '12:15', end: '13:00' },
  ];
  // Class-specific rooms
  const classRooms: Record<string, string> = {};
  classIds.forEach((cid, i) => {
    classRooms[cid] = `Room ${101 + i * 100}`;
  });

  const timetableRows: any[] = [];
  for (const cid of classIds) {
    for (const day of days) {
      for (const period of periods) {
        // Assign subject round-robin based on day + period index
        const dayIdx = days.indexOf(day);
        const periodIdx = periods.indexOf(period);
        const subjectIdx = (dayIdx + periodIdx) % subjectIds.length;
        timetableRows.push({
          id: uuid(),
          classId: cid,
          subjectId: subjectIds[subjectIdx],
          day,
          startTime: period.start,
          endTime: period.end,
          room: classRooms[cid],
        });
      }
    }
  }
  console.log('📦 Seeding TimetableSlots...');
  check('TimetableSlots', await supabase.from('TimetableSlot').insert(timetableRows));

  // ──────────────────────────────────────────────────────────────────
  // 18. TransportRoutes (3)
  // ──────────────────────────────────────────────────────────────────
  const routeIds = [uuid(), uuid(), uuid()];
  console.log('📦 Seeding TransportRoutes...');
  check('TransportRoutes', await supabase.from('TransportRoute').insert([
    { id: routeIds[0], name: 'Route A - City Center', busNumber: 'KA-01-1234', driverName: 'Ramu K.', driverPhone: '+91 99887 76655', capacity: 40, vehicleType: 'BUS', createdAt: ts, updatedAt: ts },
    { id: routeIds[1], name: 'Route B - Suburb', busNumber: 'KA-01-5678', driverName: 'Suresh M.', driverPhone: '+91 99887 76656', capacity: 30, vehicleType: 'VAN', createdAt: ts, updatedAt: ts },
    { id: routeIds[2], name: 'Route C - Highway Area', busNumber: 'KA-01-9012', driverName: 'Ganesh B.', driverPhone: '+91 99887 76657', capacity: 20, vehicleType: 'AUTO', createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 19. TransportAssignments (4)
  // ──────────────────────────────────────────────────────────────────
  console.log('📦 Seeding TransportAssignments...');
  check('TransportAssignments', await supabase.from('TransportAssignment').insert([
    { id: uuid(), studentId: studentProfileIds[0], routeId: routeIds[0], pickupPoint: 'MG Road Bus Stand', dropPoint: 'School Main Gate', fee: 1500, status: 'ACTIVE', createdAt: ts, updatedAt: ts },
    { id: uuid(), studentId: studentProfileIds[1], routeId: routeIds[0], pickupPoint: 'Lake View Junction', dropPoint: 'School Main Gate', fee: 1500, status: 'ACTIVE', createdAt: ts, updatedAt: ts },
    { id: uuid(), studentId: studentProfileIds[2], routeId: routeIds[1], pickupPoint: 'Suburb Market Square', dropPoint: 'School Back Gate', fee: 1200, status: 'ACTIVE', createdAt: ts, updatedAt: ts },
    { id: uuid(), studentId: studentProfileIds[4], routeId: routeIds[2], pickupPoint: 'Highway Toll Gate', dropPoint: 'School Back Gate', fee: 1000, status: 'ACTIVE', createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 20. Books (8)
  // ──────────────────────────────────────────────────────────────────
  const bookIds = Array.from({ length: 8 }, () => uuid());
  console.log('📦 Seeding Books...');
  check('Books', await supabase.from('Book').insert([
    { id: bookIds[0], title: 'NCERT Mathematics - Class 10', author: 'NCERT', isbn: '978-81-7450-634-0', category: 'TEXTBOOK', totalCopies: 15, availableCopies: 10, shelfLocation: 'A1-3', publisher: 'NCERT', publishedYear: 2024, createdAt: ts, updatedAt: ts },
    { id: bookIds[1], title: 'NCERT Science - Class 10', author: 'NCERT', isbn: '978-81-7450-635-7', category: 'TEXTBOOK', totalCopies: 15, availableCopies: 8, shelfLocation: 'A1-5', publisher: 'NCERT', publishedYear: 2024, createdAt: ts, updatedAt: ts },
    { id: bookIds[2], title: 'The Story of My Experiments with Truth', author: 'Mahatma Gandhi', isbn: '978-0-486-24593-1', category: 'NON_FICTION', totalCopies: 5, availableCopies: 3, shelfLocation: 'B2-1', publisher: 'Dover Publications', publishedYear: 1983, createdAt: ts, updatedAt: ts },
    { id: bookIds[3], title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '978-0-06-112008-4', category: 'FICTION', totalCopies: 8, availableCopies: 5, shelfLocation: 'C1-2', publisher: 'HarperCollins', publishedYear: 2006, createdAt: ts, updatedAt: ts },
    { id: bookIds[4], title: 'Wings of Fire', author: 'A.P.J. Abdul Kalam', isbn: '978-81-7371-146-6', category: 'NON_FICTION', totalCopies: 6, availableCopies: 4, shelfLocation: 'B2-3', publisher: 'Universities Press', publishedYear: 1999, createdAt: ts, updatedAt: ts },
    { id: bookIds[5], title: 'Advanced English Grammar', author: 'Wren & Martin', isbn: '978-81-219-0131-3', category: 'REFERENCE', totalCopies: 10, availableCopies: 7, shelfLocation: 'D1-1', publisher: 'S. Chand', publishedYear: 2018, createdAt: ts, updatedAt: ts },
    { id: bookIds[6], title: 'NCERT Hindi - Class 9', author: 'NCERT', isbn: '978-81-7450-628-9', category: 'TEXTBOOK', totalCopies: 12, availableCopies: 12, shelfLocation: 'A2-1', publisher: 'NCERT', publishedYear: 2024, createdAt: ts, updatedAt: ts },
    { id: bookIds[7], title: 'Science Reporter - January 2025', author: 'NISCAIR', isbn: null, category: 'MAGAZINE', totalCopies: 3, availableCopies: 2, shelfLocation: 'E1-1', publisher: 'CSIR-NISCAIR', publishedYear: 2025, createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 21. BookIssues (5)
  // ──────────────────────────────────────────────────────────────────
  const todayMs = today.getTime();
  const DAY = 86400000;
  console.log('📦 Seeding BookIssues...');
  check('BookIssues', await supabase.from('BookIssue').insert([
    { id: uuid(), bookId: bookIds[0], studentId: studentProfileIds[0], issuedDate: new Date(todayMs - 5 * DAY).toISOString(), dueDate: new Date(todayMs + 10 * DAY).toISOString(), returnedDate: null, status: 'ISSUED', fine: 0, createdAt: ts, updatedAt: ts },
    { id: uuid(), bookId: bookIds[3], studentId: studentProfileIds[1], issuedDate: new Date(todayMs - 20 * DAY).toISOString(), dueDate: new Date(todayMs - 6 * DAY).toISOString(), returnedDate: new Date(todayMs - 8 * DAY).toISOString(), status: 'RETURNED', fine: 10, remarks: 'Returned 2 days late', createdAt: ts, updatedAt: ts },
    { id: uuid(), bookId: bookIds[1], studentId: studentProfileIds[4], issuedDate: new Date(todayMs - 25 * DAY).toISOString(), dueDate: new Date(todayMs - 11 * DAY).toISOString(), returnedDate: null, status: 'OVERDUE', fine: 20, remarks: 'Reminder sent to parent', createdAt: ts, updatedAt: ts },
    { id: uuid(), bookId: bookIds[4], studentId: studentProfileIds[2], issuedDate: new Date(todayMs - 2 * DAY).toISOString(), dueDate: new Date(todayMs + 13 * DAY).toISOString(), returnedDate: null, status: 'ISSUED', fine: 0, createdAt: ts, updatedAt: ts },
    { id: uuid(), bookId: bookIds[5], studentId: studentProfileIds[6], issuedDate: new Date(todayMs - 30 * DAY).toISOString(), dueDate: new Date(todayMs - 16 * DAY).toISOString(), returnedDate: new Date(todayMs - 16 * DAY).toISOString(), status: 'RETURNED', fine: 0, createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 22. Messages (8)
  // ──────────────────────────────────────────────────────────────────
  console.log('📦 Seeding Messages...');
  check('Messages', await supabase.from('Message').insert([
    { id: uuid(), senderId: adminUserId, receiverId: teacher1UserId, subject: 'Staff Meeting Reminder', content: 'Please attend the staff meeting scheduled for Monday at 3:00 PM in the conference room. Agenda: upcoming exam schedule and curriculum review.', priority: 'IMPORTANT', status: 'SENT', isBroadcast: false, createdAt: ts, updatedAt: ts },
    { id: uuid(), senderId: teacher1UserId, receiverId: adminUserId, subject: 'Re: Staff Meeting Reminder', content: 'Thank you for the reminder. I have prepared the Mathematics curriculum review document and will present it during the meeting.', priority: 'NORMAL', status: 'SENT', isBroadcast: false, createdAt: ts, updatedAt: ts },
    { id: uuid(), senderId: adminUserId, receiverId: parent1UserId, subject: 'Fee Payment Confirmation', content: 'This is to confirm that we have received the tuition fee payment for Aarav Patel for the month of February. Receipt No: RCP4521. Amount: ₹6,000.', priority: 'NORMAL', status: 'SENT', isBroadcast: false, createdAt: ts, updatedAt: ts },
    { id: uuid(), senderId: teacher1UserId, receiverId: parent1UserId, subject: "Aarav's Math Performance", content: 'Dear Parent, I wanted to inform you that Aarav has shown excellent improvement in Mathematics this term. His average score has increased from 72% to 88%. Keep up the good work!', priority: 'IMPORTANT', status: 'SENT', isBroadcast: false, createdAt: ts, updatedAt: ts },
    { id: uuid(), senderId: parent1UserId, receiverId: teacher1UserId, subject: "Re: Aarav's Math Performance", content: 'Thank you so much for the update! We are very proud of Aarav. Could you recommend some additional practice material for the summer break?', priority: 'NORMAL', status: 'SENT', isBroadcast: false, createdAt: ts, updatedAt: ts },
    { id: uuid(), senderId: adminUserId, receiverId: null, subject: null, content: 'Dear students and parents, please note that the school timings will change from next Monday. New timings: 8:00 AM to 2:30 PM. This is effective from April 1st.', priority: 'IMPORTANT', status: 'SENT', isBroadcast: true, createdAt: ts, updatedAt: ts },
    { id: uuid(), senderId: adminUserId, receiverId: null, subject: null, content: 'IMPORTANT: The annual science exhibition has been rescheduled to March 28th due to unavoidable circumstances. All participants are requested to prepare accordingly.', priority: 'URGENT', status: 'SENT', isBroadcast: true, createdAt: ts, updatedAt: ts },
    { id: uuid(), senderId: teacher2UserId, receiverId: adminUserId, subject: 'Leave Application', content: 'I would like to apply for a 2-day leave on March 20-21 for personal reasons. I have arranged for a substitute teacher to cover my classes.', priority: 'NORMAL', status: 'SENT', isBroadcast: false, createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 23. SchoolEvents (6)
  // ──────────────────────────────────────────────────────────────────
  console.log('📦 Seeding SchoolEvents...');
  check('SchoolEvents', await supabase.from('SchoolEvent').insert([
    { id: uuid(), title: 'Annual Day Celebration 2025', description: 'A grand celebration showcasing student talent through dance, drama, music, and art. Chief Guest: Prof. Anand Sharma, Vice Chancellor of Delhi University.', eventDate: '2025-03-20T00:00:00.000Z', eventType: 'CELEBRATION', venue: 'School Auditorium', organizer: 'Cultural Committee', status: 'COMPLETED', highlights: JSON.stringify(['Over 200 students participated', 'Chief Guest felicitated top performers', 'Parent attendance: 350+', 'New school song premiered']), createdAt: ts, updatedAt: ts },
    { id: uuid(), title: 'Inter-House Sports Tournament', description: 'Annual sports competition between Emerald, Ruby, Sapphire, and Topaz houses. Events include track & field, basketball, cricket, and badminton.', eventDate: '2025-02-15T00:00:00.000Z', eventType: 'SPORTS', venue: 'School Sports Ground', organizer: 'Sports Department', status: 'COMPLETED', highlights: JSON.stringify(['Emerald House won overall championship', '3 new school records broken', 'Best Athlete: Arjun Singh (Class 10)']), createdAt: ts, updatedAt: ts },
    { id: uuid(), title: 'Science Exhibition 2025', description: 'Students present innovative science projects and experiments. Topics include renewable energy, water purification, AI applications, and space exploration.', eventDate: '2025-03-28T00:00:00.000Z', eventType: 'ACADEMIC', venue: 'Science Labs & Exhibition Hall', organizer: 'Science Department', status: 'UPCOMING', highlights: JSON.stringify(['45 projects registered', 'External judges from IIT Delhi', 'Cash prizes for top 3 projects']), createdAt: ts, updatedAt: ts },
    { id: uuid(), title: 'Republic Day Celebration', description: 'Flag hoisting ceremony followed by cultural program including patriotic songs, speeches, and a march past by all four houses.', eventDate: '2025-01-26T00:00:00.000Z', eventType: 'CELEBRATION', venue: 'School Ground', organizer: 'Admin Department', status: 'COMPLETED', highlights: JSON.stringify(['Flag hoisted by District Collector', 'NCC cadets performed march past', 'Patriotic song competition held']), createdAt: ts, updatedAt: ts },
    { id: uuid(), title: 'Educational Field Trip - Nehru Planetarium', description: 'One-day educational trip to Nehru Planetarium and National Science Centre for Class 9 students.', eventDate: '2025-04-10T00:00:00.000Z', eventType: 'FIELD_TRIP', venue: 'Nehru Planetarium, New Delhi', organizer: 'Priya Sharma', status: 'UPCOMING', highlights: JSON.stringify(['45 students from Class 9', 'Departure: 8:00 AM from school', 'Carry lunch and water bottle']), createdAt: ts, updatedAt: ts },
    { id: uuid(), title: 'Holi Cultural Program', description: 'Pre-Holi celebration with rangoli competition, folk dance performances, and a special assembly.', eventDate: '2025-03-13T00:00:00.000Z', eventType: 'CULTURAL', venue: 'School Auditorium', organizer: 'Cultural Committee', status: 'COMPLETED', highlights: JSON.stringify(['Best rangoli: Class 10A', 'Folk dance: 12 performances', 'Eco-friendly colors only']), createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // 24. NotificationTemplates (6)
  // ──────────────────────────────────────────────────────────────────
  console.log('📦 Seeding NotificationTemplates...');
  check('NotificationTemplates', await supabase.from('NotificationTemplate').insert([
    { id: uuid(), name: 'Fee Payment Reminder', type: 'EMAIL', subject: 'Fee Payment Due - {{studentName}}', body: 'Dear {{parentName}},\n\nThis is a gentle reminder that the fee of ₹{{amount}} for {{studentName}} is due on {{dueDate}}. Please ensure timely payment to avoid late charges.\n\nYou can make the payment online through the school portal or at the school office.\n\nRegards,\nVidya Mandir School Accounts Department', variables: JSON.stringify(['parentName', 'studentName', 'amount', 'dueDate']), category: 'FEE', createdAt: ts, updatedAt: ts },
    { id: uuid(), name: 'Attendance Alert', type: 'SMS', subject: null, body: '{{parentName}}, {{studentName}} was marked {{status}} today ({{date}}). If you believe this is incorrect, please contact the class teacher within 24 hours. - Vidya Mandir School', variables: JSON.stringify(['parentName', 'studentName', 'status', 'date']), category: 'ATTENDANCE', createdAt: ts, updatedAt: ts },
    { id: uuid(), name: 'Exam Schedule Notification', type: 'IN_APP', subject: null, body: 'Dear students, {{examName}} for {{subject}} is scheduled on {{examDate}} at {{examTime}}. Please ensure you are well-prepared. All the best!', variables: JSON.stringify(['examName', 'subject', 'examDate', 'examTime']), category: 'EXAM', createdAt: ts, updatedAt: ts },
    { id: uuid(), name: 'Transport Delay Alert', type: 'SMS', subject: null, body: 'Parents, Route {{routeName}} is delayed by {{delayMinutes}} minutes today due to {{reason}}. Estimated arrival time at pickup point: {{eta}}. We apologize for the inconvenience. - Vidya Mandir Transport', variables: JSON.stringify(['routeName', 'delayMinutes', 'reason', 'eta']), category: 'TRANSPORT', createdAt: ts, updatedAt: ts },
    { id: uuid(), name: 'General Announcement', type: 'IN_APP', subject: null, body: '{{message}}', variables: JSON.stringify(['message']), category: 'GENERAL', createdAt: ts, updatedAt: ts },
    { id: uuid(), name: 'Low Attendance Warning', type: 'EMAIL', subject: 'Low Attendance Warning - {{studentName}}', body: "Dear {{parentName}},\n\nWe wish to inform you that {{studentName}}'s attendance is currently {{percentage}}%, which is below the required minimum of 75%.\n\nAs per school policy, students with attendance below 75% may not be permitted to appear for examinations. We request you to ensure regular attendance going forward.\n\nIf there are any medical or personal reasons for the absence, please submit the necessary documentation to the class teacher.\n\nRegards,\nVidya Mandir School Administration", variables: JSON.stringify(['parentName', 'studentName', 'percentage']), category: 'ATTENDANCE', createdAt: ts, updatedAt: ts },
  ]));

  // ──────────────────────────────────────────────────────────────────
  // Summary
  // ──────────────────────────────────────────────────────────────────
  console.log('\n✅ Seed completed successfully!');
  console.log('\n─── Login Credentials ────');
  console.log('Admin:   admin@school.com  / admin123');
  console.log('Teacher: priya@school.com  / teacher123');
  console.log('Teacher: amit@school.com   / teacher123');
  console.log('Parent:  suresh@mail.com   / parent123');
  console.log('Student: adm001@school.com / student123');
}

seed().catch((e) => {
  console.error('❌ Seed failed:', e);
  process.exit(1);
});
