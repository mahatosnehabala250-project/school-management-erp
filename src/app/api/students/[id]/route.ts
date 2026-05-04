import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

function getUserFromRequest(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const decoded = Buffer.from(authHeader.split(' ')[1], 'base64').toString('utf-8');
    const [userId, role] = decoded.split(':');
    return { userId, role };
  } catch { return null; }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const { id } = await params;

    const student = await db.studentProfile.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true, phone: true, role: true } },
        class: true,
        parent: {
          include: { user: { select: { name: true, phone: true, email: true } } },
        },
      },
    });

    if (!student) return NextResponse.json({ message: 'Student not found' }, { status: 404 });

    // Security checks
    if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent && student.parentId !== parent.id) {
        return NextResponse.json({ message: 'Access denied' }, { status: 403 });
      }
    }
    if (auth.role === 'STUDENT' && student.userId !== auth.userId) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }
    if (auth.role === 'TEACHER') {
      const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
      if (teacher) {
        const assignment = await db.teacherClassAssignment.findFirst({
          where: { teacherId: teacher.id, classId: student.classId },
        });
        if (!assignment) return NextResponse.json({ message: 'Access denied' }, { status: 403 });
      }
    }

    // Attendance summary
    const totalAttendance = await db.attendance.count({ where: { studentId: id } });
    const presentCount = await db.attendance.count({ where: { studentId: id, status: 'PRESENT' } });
    const absentCount = await db.attendance.count({ where: { studentId: id, status: 'ABSENT' } });
    const lateCount = await db.attendance.count({ where: { studentId: id, status: 'LATE' } });

    // Recent marks
    const marks = await db.mark.findMany({
      where: { studentId: id },
      include: { exam: { include: { subject: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    // Fee payments
    const feePayments = await db.feePayment.findMany({
      where: { studentId: id },
      include: { feeStructure: true },
      orderBy: { dueDate: 'desc' },
      take: 10,
    });

    return NextResponse.json({
      ...student,
      attendance: {
        total: totalAttendance,
        present: presentCount,
        absent: absentCount,
        late: lateCount,
        percentage: totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0,
      },
      marks,
      feePayments,
    });
  } catch (error) {
    console.error('Student detail error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
