import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Helper to extract user from token
function getUserFromRequest(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId, role] = decoded.split(':');
    return { userId, role };
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const user = await db.user.findUnique({ where: { id: auth.userId } });
    if (!user) return NextResponse.json({ message: 'User not found' }, { status: 401 });

    const stats: Record<string, unknown> = {};

    if (user.role === 'ADMIN') {
      const totalStudents = await db.studentProfile.count({ where: { isActive: true } });
      const totalTeachers = await db.teacherProfile.count();
      const thisMonth = new Date();
      thisMonth.setDate(1);
      thisMonth.setHours(0, 0, 0, 0);
      const feeCollected = await db.feePayment.aggregate({
        where: { status: 'PAID', paidDate: { gte: thisMonth } },
        _sum: { amount: true },
      });
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const totalPresent = await db.attendance.count({ where: { date: today, status: 'PRESENT' } });
      const totalRecords = await db.attendance.count({ where: { date: today } });
      const attendancePercent = totalRecords > 0 ? Math.round((totalPresent / totalRecords) * 100) : 0;

      stats.totalStudents = totalStudents;
      stats.totalTeachers = totalTeachers;
      stats.feeCollected = feeCollected._sum.amount || 0;
      stats.feeCollectedThisMonth = feeCollected._sum.amount || 0;
      stats.attendancePercent = attendancePercent;
      stats.attendanceTodayPercent = attendancePercent;
      stats.totalClasses = await db.class.count({ where: { isActive: true } });

      // Recent notices
      stats.recentNotices = await db.notice.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { name: true } } },
      });

    } else if (user.role === 'TEACHER') {
      const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
      if (!teacher) return NextResponse.json({ message: 'Teacher profile not found' }, { status: 404 });

      const assignments = await db.teacherClassAssignment.findMany({
        where: { teacherId: teacher.id },
        include: { class: true },
      });
      const classIds = assignments.map(a => a.classId);
      stats.assignedClasses = assignments.map(a => ({
        id: a.class.id, name: a.class.name, section: a.class.section, grade: a.class.grade,
      }));

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayClasses = await db.attendance.groupBy({
        by: ['studentId'],
        where: { date: today },
      });
      stats.todayAttendanceDone = new Set(todayClasses.map(r => r.studentId)).size > 0;

      // Attendance status per class
      stats.todayAttendanceStatus = assignments.map(a => ({
        classId: a.class.id,
        className: `${a.class.name}-${a.class.section}`,
        done: new Set(todayClasses.map(r => r.studentId)).size > 0,
      }));

      // Recent exams - flat
      const recentExams = await db.exam.findMany({
        where: { classId: { in: classIds } },
        take: 5,
        orderBy: { date: 'desc' },
        include: { subject: true, class: true },
      });
      stats.upcomingExams = recentExams.map(e => ({
        id: e.id, name: e.name, date: e.date.toISOString(),
        subject: e.subject.name,
        className: `${e.class.name}-${e.class.section}`,
      }));

      // Homework count
      stats.homeworkCount = await db.homework.count({
        where: { classId: { in: classIds }, isActive: true },
      });

    } else if (user.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (!parent) return NextResponse.json({ message: 'Parent profile not found' }, { status: 404 });

      const childRecords = await db.studentProfile.findMany({
        where: { parentId: parent.id, isActive: true },
        include: { class: true, user: { select: { name: true, email: true } } },
      });

      // Transform children to flat shape for frontend
      const childrenPromises = childRecords.map(async (child) => {
        const total = await db.attendance.count({ where: { studentId: child.id } });
        const present = await db.attendance.count({ where: { studentId: child.id, status: 'PRESENT' } });
        const attendancePercent = total > 0 ? Math.round((present / total) * 100) : 0;

        const fees = await db.feePayment.findMany({ where: { studentId: child.id } });
        const totalFeeAmount = fees.reduce((sum, f) => sum + f.amount, 0);
        const pendingFeeAmount = fees.filter(f => f.status === 'UNPAID').reduce((sum, f) => sum + f.amount, 0);
        const feeStatus = pendingFeeAmount === 0 ? 'PAID' : (pendingFeeAmount < totalFeeAmount ? 'PARTIAL' : 'UNPAID');

        return {
          id: child.id,
          name: child.user.name,
          admissionNo: child.admissionNo,
          className: `${child.class.name}-${child.class.section}`,
          attendancePercent,
          feeStatus,
          pendingFeeAmount,
          totalFeeAmount,
        };
      });
      stats.children = await Promise.all(childrenPromises);

      // Fee status for children
      const childIds = childRecords.map(c => c.id);
      const pendingFees = await db.feePayment.count({
        where: { studentId: { in: childIds }, status: 'UNPAID' },
      });
      const totalFees = await db.feePayment.count({
        where: { studentId: { in: childIds } },
      });
      stats.pendingFees = pendingFees;
      stats.totalFees = totalFees;

      // Recent notices
      stats.recentNotices = await db.notice.findMany({
        where: { targetAudience: { in: ['ALL', 'PARENTS'] } },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { name: true } } },
      });

    } else if (user.role === 'STUDENT') {
      const student = await db.studentProfile.findUnique({
        where: { userId: auth.userId },
        include: { class: true, user: { select: { name: true, email: true } } },
      });
      if (!student) return NextResponse.json({ message: 'Student profile not found' }, { status: 404 });

      // Profile
      stats.profile = {
        className: `${student.class.name}-${student.class.section}`,
        rollNumber: student.rollNumber,
        admissionNo: student.admissionNo,
      };

      const total = await db.attendance.count({ where: { studentId: student.id } });
      const present = await db.attendance.count({ where: { studentId: student.id, status: 'PRESENT' } });
      stats.attendancePercent = total > 0 ? Math.round((present / total) * 100) : 0;

      // Latest exam results - flat
      const marks = await db.mark.findMany({
        where: { studentId: student.id },
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { exam: { include: { subject: true, class: true } } },
      });
      const pct = (m: number, mx: number) => Math.round((m / mx) * 100);
      const grade = (m: number, mx: number) => {
        const p = pct(m, mx);
        if (p >= 90) return 'A+'; if (p >= 80) return 'A'; if (p >= 70) return 'B+';
        if (p >= 60) return 'B'; if (p >= 50) return 'C'; return 'D';
      };
      stats.latestResults = marks.map(m => ({
        examName: m.exam.name,
        subject: m.exam.subject.name,
        marksObtained: m.marksObtained,
        maxMarks: m.exam.maxMarks,
        grade: grade(m.marksObtained, m.exam.maxMarks),
        date: m.exam.date.toISOString(),
      }));

      // Recent notices
      const notices = await db.notice.findMany({
        where: { targetAudience: { in: ['ALL', 'STUDENTS'] } },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { name: true } } },
      });
      stats.recentNotices = notices.map(n => ({
        id: n.id, title: n.title, priority: n.priority, createdAt: n.createdAt.toISOString(),
      }));
      stats.upcomingEvents = [];
    }

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
