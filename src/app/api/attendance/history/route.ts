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

export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');
    const studentId = searchParams.get('studentId');

    // Build date range - last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    let where: Record<string, unknown> = {
      date: { gte: thirtyDaysAgo },
    };

    // Role-based filtering
    if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent) {
        const children = await db.studentProfile.findMany({
          where: { parentId: parent.id },
          select: { id: true },
        });
        where.studentId = studentId
          ? (children.some(c => c.id === studentId) ? studentId : '__none__')
          : { in: children.map(c => c.id) };
      }
    } else if (auth.role === 'STUDENT') {
      const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (student) where.studentId = student.id;
    } else if (studentId) {
      where.studentId = studentId;
    }

    if (classId) {
      where.student = { ...((where.student as object) || {}), classId };
    }

    const attendance = await db.attendance.findMany({
      where,
      include: {
        student: {
          include: {
            user: { select: { name: true } },
            class: { select: { name: true, section: true } },
          },
        },
      },
      orderBy: [{ date: 'desc' }, { student: { rollNumber: 'asc' } }],
      take: 200,
    });

    // Calculate summary
    const summary = {
      total: attendance.length,
      present: attendance.filter(a => a.status === 'PRESENT').length,
      absent: attendance.filter(a => a.status === 'ABSENT').length,
      late: attendance.filter(a => a.status === 'LATE').length,
      percentage: attendance.length > 0
        ? Math.round((attendance.filter(a => a.status === 'PRESENT').length / attendance.length) * 100)
        : 0,
    };

    return NextResponse.json({ attendance, summary });
  } catch (error) {
    console.error('Attendance history error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
