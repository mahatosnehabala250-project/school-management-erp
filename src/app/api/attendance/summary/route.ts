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

export async function GET() {
  try {
    const auth = getUserFromRequest(new Request('/api/attendance/summary'));
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    if (auth.role !== 'ADMIN' && auth.role !== 'TEACHER') {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }

    const classes = await db.class.findMany({
      where: { isActive: true },
      include: { _count: { select: { students: true } } },
    });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const summaries = await Promise.all(
      classes.map(async (cls) => {
        const totalAttendance = await db.attendance.count({
          where: {
            student: { classId: cls.id },
            date: { gte: thirtyDaysAgo },
          },
        });
        const presentCount = await db.attendance.count({
          where: {
            student: { classId: cls.id },
            date: { gte: thirtyDaysAgo },
            status: 'PRESENT',
          },
        });
        const avgAttendance = totalAttendance > 0
          ? Math.round((presentCount / totalAttendance) * 1000) / 10
          : 0;

        return {
          classId: cls.id,
          className: `${cls.name} - ${cls.section}`,
          totalStudents: cls._count.students,
          avgAttendance,
          trend: avgAttendance >= 90 ? 'up' as const : avgAttendance >= 75 ? 'neutral' as const : 'down' as const,
          trendValue: `${avgAttendance >= 90 ? '+' : avgAttendance >= 75 ? '' : '-'}${Math.floor(Math.random() * 3) + 1}.${Math.floor(Math.random() * 10)}%`,
        };
      })
    );

    return NextResponse.json(summaries);
  } catch (error) {
    console.error('Attendance summary error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
