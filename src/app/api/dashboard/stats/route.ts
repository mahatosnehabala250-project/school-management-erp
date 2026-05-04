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
      stats.assignedClasses = assignments.map(a => ({ ...a.class, isClassTeacher: a.isClassTeacher }));

      const classIds = assignments.map(a => a.classId);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayClasses = await db.attendance.groupBy({
        by: ['studentId'],
        where: { date: today },
      });
      stats.todayAttendanceDone = new Set(todayClasses.map(r => r.studentId)).size > 0;

      // Recent exams
      stats.recentExams = await db.exam.findMany({
        where: { classId: { in: classIds } },
        take: 5,
        orderBy: { date: 'desc' },
        include: { subject: true, class: true },
      });

    } else if (user.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (!parent) return NextResponse.json({ message: 'Parent profile not found' }, { status: 404 });

      const children = await db.studentProfile.findMany({
        where: { parentId: parent.id, isActive: true },
        include: { class: true, user: { select: { name: true, email: true } } },
      });
      stats.children = children;

      // Calculate attendance percentage for each child
      for (const child of children) {
        const total = await db.attendance.count({ where: { studentId: child.id } });
        const present = await db.attendance.count({ where: { studentId: child.id, status: 'PRESENT' } });
        (child as any).attendancePercent = total > 0 ? Math.round((present / total) * 100) : 0;
      }

      // Fee status for children
      const childIds = children.map(c => c.id);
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

      stats.student = student;

      const total = await db.attendance.count({ where: { studentId: student.id } });
      const present = await db.attendance.count({ where: { studentId: student.id, status: 'PRESENT' } });
      stats.attendancePercent = total > 0 ? Math.round((present / total) * 100) : 0;

      // Latest exam results
      const marks = await db.mark.findMany({
        where: { studentId: student.id },
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { exam: { include: { subject: true, class: true } } },
      });
      stats.recentMarks = marks;

      // Recent notices
      stats.recentNotices = await db.notice.findMany({
        where: { targetAudience: { in: ['ALL', 'STUDENTS'] } },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { name: true } } },
      });
    }

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
