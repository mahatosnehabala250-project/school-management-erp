import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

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

    const db = new PrismaClient();
    const { searchParams } = new URL(request.url);
    let classId = searchParams.get('classId');
    const day = searchParams.get('day');

    // Auto-resolve classId for students and parents
    if (!classId) {
      if (auth.role === 'STUDENT') {
        const student = await db.studentProfile.findUnique({
          where: { userId: auth.userId },
          select: { classId: true },
        });
        classId = student?.classId || null;
      } else if (auth.role === 'PARENT') {
        const child = await db.studentProfile.findFirst({
          where: { parentId: { in: (await db.parentProfile.findMany({ where: { userId: auth.userId }, select: { id: true } })).map(p => p.id) } },
          select: { classId: true },
        });
        classId = child?.classId || null;
      }
    }

    if (!classId) {
      // For admin/teacher without classId, return available classes
      const classes = await db.class.findMany({ where: { isActive: true }, orderBy: [{ grade: 'asc' }, { section: 'asc' }] });
      await db.$disconnect();
      return NextResponse.json({ classes, slots: [] });
    }

    // For students and parents, verify they have access to this class
    if (auth.role === 'STUDENT') {
      const student = await db.studentProfile.findUnique({
        where: { userId: auth.userId },
        select: { classId: true },
      });
      if (!student || student.classId !== classId) {
        await db.$disconnect();
        return NextResponse.json({ message: 'Not authorized' }, { status: 403 });
      }
    } else if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({
        where: { userId: auth.userId },
        include: { children: { select: { classId: true } } },
      });
      if (!parent || !parent.children.some(c => c.classId === classId)) {
        await db.$disconnect();
        return NextResponse.json({ message: 'Not authorized' }, { status: 403 });
      }
    } else if (auth.role === 'TEACHER') {
      const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
      if (!teacher) { await db.$disconnect(); return NextResponse.json({ message: 'Not authorized' }, { status: 403 }); }
      const assignment = await db.teacherClassAssignment.findFirst({
        where: { teacherId: teacher.id, classId },
      });
      if (!assignment) {
        await db.$disconnect();
        return NextResponse.json({ message: 'Not authorized for this class' }, { status: 403 });
      }
    }

    // Build where clause
    const where: Record<string, unknown> = { classId };
    if (day) where.day = day;

    const slots = await db.timetableSlot.findMany({
      where,
      include: {
        subject: { select: { id: true, name: true, code: true } },
      },
      orderBy: [{ day: 'asc' }, { startTime: 'asc' }],
    });

    await db.$disconnect();
    return NextResponse.json(slots);
  } catch (error) {
    console.error('Timetable GET error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth || auth.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Only admin can create timetable slots' }, { status: 403 });
    }

    const db = new PrismaClient();
    const body = await request.json();
    const { classId, subjectId, day, startTime, endTime, room } = body;

    if (!classId || !subjectId || !day || !startTime || !endTime) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
    }

    const validDays = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
    if (!validDays.includes(day)) {
      return NextResponse.json({ message: 'Invalid day. Must be MON, TUE, WED, THU, or FRI' }, { status: 400 });
    }

    const slot = await db.timetableSlot.create({
      data: { classId, subjectId, day, startTime, endTime, room: room || null },
      include: {
        subject: { select: { id: true, name: true, code: true } },
      },
    });

    await db.$disconnect();
    return NextResponse.json(slot, { status: 201 });
  } catch (error) {
    console.error('Timetable POST error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
