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

    if (auth.role !== 'ADMIN' && auth.role !== 'TEACHER') {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');
    const dateStr = searchParams.get('date');

    if (!classId) {
      return NextResponse.json({ message: 'Class ID is required' }, { status: 400 });
    }

    // Verify teacher has access to this class
    if (auth.role === 'TEACHER') {
      const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
      if (teacher) {
        const assignment = await db.teacherClassAssignment.findFirst({
          where: { teacherId: teacher.id, classId },
        });
        if (!assignment) return NextResponse.json({ message: 'Access denied' }, { status: 403 });
      }
    }

    // Get class info
    const classInfo = await db.class.findUnique({ where: { id: classId } });
    if (!classInfo) {
      return NextResponse.json({ message: 'Class not found' }, { status: 404 });
    }

    // Parse date
    const targetDate = dateStr
      ? new Date(dateStr)
      : new Date();
    targetDate.setHours(0, 0, 0, 0);

    // Get all active students in the class
    const studentsInClass = await db.studentProfile.findMany({
      where: { classId, isActive: true },
      include: { user: { select: { name: true } } },
      orderBy: { rollNumber: 'asc' },
    });

    // Get attendance records for this class+date
    const attendanceRecords = await db.attendance.findMany({
      where: {
        studentId: { in: studentsInClass.map(s => s.id) },
        date: targetDate,
      },
    });

    // Build a map of studentId -> status
    const statusMap = new Map(attendanceRecords.map(r => [r.studentId, r.status]));

    // Merge students with their attendance status
    const students = studentsInClass.map(s => ({
      studentId: s.id,
      name: s.user.name,
      rollNumber: s.rollNumber,
      status: (statusMap.get(s.id) || 'PRESENT') as 'PRESENT' | 'ABSENT' | 'LATE',
    }));

    return NextResponse.json({
      classId,
      className: `${classInfo.name} - ${classInfo.section}`,
      date: targetDate.toISOString().split('T')[0],
      students,
    });
  } catch (error) {
    console.error('Attendance GET error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth || (auth.role !== 'ADMIN' && auth.role !== 'TEACHER')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { classId, date, records } = body;

    if (!classId || !date || !records || !Array.isArray(records)) {
      return NextResponse.json({ message: 'Class ID, date, and records are required' }, { status: 400 });
    }

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    // Upsert attendance records
    const results = [];
    for (const record of records) {
      const { studentId, status } = record;

      const existing = await db.attendance.findUnique({
        where: { studentId_date: { studentId, date: targetDate } },
      });

      if (existing) {
        const updated = await db.attendance.update({
          where: { studentId_date: { studentId, date: targetDate } },
          data: { status, markedBy: auth.userId },
        });
        results.push(updated);
      } else {
        const created = await db.attendance.create({
          data: { studentId, date: targetDate, status, markedBy: auth.userId },
        });
        results.push(created);
      }
    }

    return NextResponse.json({ message: `Attendance saved for ${results.length} students`, count: results.length });
  } catch (error) {
    console.error('Attendance POST error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
