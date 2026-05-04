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

function deriveStatus(examDate: Date): 'UPCOMING' | 'COMPLETED' | 'IN_PROGRESS' {
  const now = new Date();
  const exam = new Date(examDate);

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  if (exam >= todayStart && exam <= todayEnd) return 'IN_PROGRESS';
  if (exam < todayStart) return 'COMPLETED';
  return 'UPCOMING';
}

export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');
    const subjectId = searchParams.get('subjectId');

    let where: Record<string, unknown> = { isActive: true };

    // Filter by role access
    if (auth.role === 'TEACHER') {
      const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
      if (teacher) {
        const assignments = await db.teacherClassAssignment.findMany({
          where: { teacherId: teacher.id },
          select: { classId: true },
        });
        where.classId = classId
          ? (assignments.some(a => a.classId === classId) ? classId : '__none__')
          : { in: assignments.map(a => a.classId) };
      }
    } else if (auth.role === 'STUDENT') {
      const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (student) where.classId = student.classId;
    } else if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent) {
        const children = await db.studentProfile.findMany({
          where: { parentId: parent.id },
          select: { classId: true },
        });
        const classIds = [...new Set(children.map(c => c.classId))];
        where.classId = classIds.length > 0 ? { in: classIds } : '__none__';
      }
    } else if (classId) {
      where.classId = classId;
    }

    if (subjectId) where.subjectId = subjectId;

    const exams = await db.exam.findMany({
      where,
      include: {
        subject: true,
        class: true,
        _count: { select: { marks: true } },
      },
      orderBy: { date: 'desc' },
    });

    // Transform to flat ExamItem objects
    const flatExams = exams.map((exam) => ({
      id: exam.id,
      name: exam.name,
      type: exam.type,
      date: exam.date.toISOString(),
      subject: exam.subject.name,
      className: `${exam.class.name} - ${exam.class.section}`,
      classId: exam.classId,
      maxMarks: exam.maxMarks,
      totalStudents: exam._count.marks,
      status: deriveStatus(exam.date),
    }));

    return NextResponse.json(flatExams);
  } catch (error) {
    console.error('Exams list error:', error);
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
    const { name, type, classId, subjectId, date, maxMarks } = body;

    if (!name || !classId || !subjectId || !date) {
      return NextResponse.json({ message: 'Name, class, subject, and date are required' }, { status: 400 });
    }

    const exam = await db.exam.create({
      data: {
        name, type: type || 'MIDTERM', classId, subjectId,
        date: new Date(date), maxMarks: maxMarks || 100,
      },
      include: { subject: true, class: true },
    });

    // Return flat response matching ExamItem
    return NextResponse.json({
      id: exam.id,
      name: exam.name,
      type: exam.type,
      date: exam.date.toISOString(),
      subject: exam.subject.name,
      className: `${exam.class.name} - ${exam.class.section}`,
      classId: exam.classId,
      maxMarks: exam.maxMarks,
      totalStudents: 0,
      status: deriveStatus(exam.date),
    }, { status: 201 });
  } catch (error) {
    console.error('Create exam error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
