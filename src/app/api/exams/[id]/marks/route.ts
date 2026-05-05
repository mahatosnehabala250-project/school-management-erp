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

    const marks = await db.mark.findMany({
      where: { examId: id },
      include: {
        student: {
          include: {
            user: { select: { name: true } },
            class: { select: { name: true, section: true } },
          },
        },
      },
      orderBy: { student: { rollNumber: 'asc' } },
    });

    const examData = await db.exam.findUnique({
      where: { id },
      include: { subject: true, class: true },
    });

    if (!examData) return NextResponse.json({ message: 'Exam not found' }, { status: 404 });

    // Flatten exam to match component interface
    const exam = {
      id: examData.id,
      name: examData.name,
      subject: examData.subject?.name || 'Unknown',
      className: examData.class ? `${examData.class.name} ${examData.class.section}` : 'Unknown',
      maxMarks: examData.maxMarks,
      date: examData.date?.toISOString() || '',
    };

    // Flatten marks to match component interface
    const flatMarks = marks.map(m => ({
      studentId: m.studentId,
      studentName: m.student?.user?.name || 'Unknown',
      rollNumber: m.student?.rollNumber || '',
      marksObtained: m.marksObtained,
      maxMarks: exam.maxMarks,
      remarks: m.remarks || undefined,
    }));

    // For students: only return their own marks
    if (auth.role === 'STUDENT') {
      const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (student) {
        const myMark = flatMarks.find(m => m.studentId === student.id);
        return NextResponse.json({ exam, marks: myMark ? [myMark] : [] });
      }
    }

    // For parents: only return their children's marks
    if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent) {
        const children = await db.studentProfile.findMany({
          where: { parentId: parent.id },
          select: { id: true },
        });
        const childIds = new Set(children.map(c => c.id));
        const filteredMarks = flatMarks.filter(m => childIds.has(m.studentId));
        return NextResponse.json({ exam, marks: filteredMarks });
      }
    }

    return NextResponse.json({ exam, marks: flatMarks });
  } catch (error) {
    console.error('Exam marks error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth || (auth.role !== 'ADMIN' && auth.role !== 'TEACHER')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { marks } = body; // Array of { studentId, marksObtained, remarks }

    if (!marks || !Array.isArray(marks)) {
      return NextResponse.json({ message: 'Marks array is required' }, { status: 400 });
    }

    const exam = await db.exam.findUnique({ where: { id } });
    if (!exam) return NextResponse.json({ message: 'Exam not found' }, { status: 404 });

    const results = [];
    for (const m of marks) {
      const { studentId, marksObtained, remarks } = m;

      const existing = await db.mark.findUnique({
        where: { examId_studentId: { examId: id, studentId } },
      });

      if (existing) {
        const updated = await db.mark.update({
          where: { examId_studentId: { examId: id, studentId } },
          data: {
            marksObtained: Math.min(marksObtained, exam.maxMarks),
            remarks: remarks || null,
          },
        });
        results.push(updated);
      } else {
        const created = await db.mark.create({
          data: {
            examId: id, studentId,
            marksObtained: Math.min(marksObtained, exam.maxMarks),
            remarks: remarks || null,
          },
        });
        results.push(created);
      }
    }

    return NextResponse.json({ message: `Marks saved for ${results.length} students`, count: results.length });
  } catch (error) {
    console.error('Save marks error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
