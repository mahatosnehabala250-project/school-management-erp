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
    const classId = searchParams.get('classId');

    // Build where clause based on role
    let where: Record<string, unknown> = { isActive: true };

    if (auth.role === 'STUDENT') {
      // Students see homework for their own class
      const student = await db.studentProfile.findUnique({
        where: { userId: auth.userId },
        select: { classId: true },
      });
      if (!student) { await db.$disconnect(); return NextResponse.json([]); }
      where.classId = student.classId;
    } else if (auth.role === 'PARENT') {
      // Parents see homework for their children's classes
      const parent = await db.parentProfile.findUnique({
        where: { userId: auth.userId },
        include: { children: { select: { classId: true } } },
      });
      if (!parent || parent.children.length === 0) { await db.$disconnect(); return NextResponse.json([]); }
      where.classId = { in: parent.children.map(c => c.classId) };
    } else if (auth.role === 'TEACHER') {
      // Teachers see homework for their assigned classes
      const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
      if (!teacher) { await db.$disconnect(); return NextResponse.json([]); }
      if (!classId) {
        const assignments = await db.teacherClassAssignment.findMany({
          where: { teacherId: teacher.id },
          select: { classId: true },
        });
        if (assignments.length === 0) { await db.$disconnect(); return NextResponse.json([]); }
        where.classId = { in: assignments.map(a => a.classId) };
      } else {
        const assignment = await db.teacherClassAssignment.findFirst({
          where: { teacherId: teacher.id, classId },
        });
        if (!assignment) { await db.$disconnect(); return NextResponse.json({ message: 'Not authorized for this class' }, { status: 403 }); }
        where.classId = classId;
      }
    } else if (auth.role === 'ADMIN') {
      if (classId) where.classId = classId;
    }

    const homework = await db.homework.findMany({
      where,
      include: {
        class: { select: { id: true, name: true, section: true } },
        subject: { select: { id: true, name: true, code: true } },
      },
      orderBy: { dueDate: 'asc' },
    });

    await db.$disconnect();
    return NextResponse.json(homework);
  } catch (error) {
    console.error('Homework GET error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth || (auth.role !== 'ADMIN' && auth.role !== 'TEACHER')) {
      return NextResponse.json({ message: 'Only admin or teacher can create homework' }, { status: 403 });
    }

    const db = new PrismaClient();
    const body = await request.json();
    const { classId, subjectId, title, description, dueDate } = body;

    if (!classId || !subjectId || !title || !description || !dueDate) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
    }

    // If teacher, verify they're assigned to the class
    if (auth.role === 'TEACHER') {
      const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
      if (!teacher) return NextResponse.json({ message: 'Teacher profile not found' }, { status: 404 });
      const assignment = await db.teacherClassAssignment.findFirst({
        where: { teacherId: teacher.id, classId },
      });
      if (!assignment) {
        return NextResponse.json({ message: 'Not authorized for this class' }, { status: 403 });
      }
    }

    const homework = await db.homework.create({
      data: {
        classId,
        subjectId,
        title,
        description,
        dueDate: new Date(dueDate),
        createdBy: auth.userId,
        isActive: true,
      },
      include: {
        class: { select: { id: true, name: true, section: true } },
        subject: { select: { id: true, name: true, code: true } },
      },
    });

    await db.$disconnect();
    return NextResponse.json(homework, { status: 201 });
  } catch (error) {
    console.error('Homework POST error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
