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

// GET - Student's issued books (student/parent)
export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const db = new PrismaClient();
    let studentIds: string[] = [];

    if (auth.role === 'STUDENT') {
      const profile = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (!profile) { await db.$disconnect(); return NextResponse.json([]); }
      studentIds = [profile.id];
    } else if (auth.role === 'PARENT') {
      const profile = await db.parentProfile.findUnique({
        where: { userId: auth.userId },
        include: { children: { select: { id: true } } },
      });
      if (!profile) { await db.$disconnect(); return NextResponse.json([]); }
      studentIds = profile.children.map(c => c.id);
    } else {
      // Admin/teacher - show all active issues
      const issues = await db.bookIssue.findMany({
        where: { status: { in: ['ISSUED', 'OVERDUE'] } },
        include: {
          book: { select: { title: true, author: true, category: true, isbn: true } },
          student: {
            select: {
              user: { select: { name: true } },
              rollNumber: true,
              class: { select: { name: true, section: true } },
            },
          },
        },
        orderBy: { dueDate: 'asc' },
      });

      // Update overdue status
      const now = new Date();
      for (const issue of issues) {
        if (new Date(issue.dueDate) < now && issue.status === 'ISSUED') {
          await db.bookIssue.update({
            where: { id: issue.id },
            data: { status: 'OVERDUE', fine: Math.ceil((now.getTime() - new Date(issue.dueDate).getTime()) / (1000 * 60 * 60 * 24)) * 5 },
          });
          issue.status = 'OVERDUE';
        }
      }

      const result = issues.map(i => ({
        id: i.id,
        bookTitle: i.book.title,
        bookAuthor: i.book.author,
        bookCategory: i.book.category,
        studentName: i.student.user.name,
        rollNumber: i.student.rollNumber,
        className: `${i.student.class.name}-${i.student.class.section}`,
        issuedDate: i.issuedDate,
        dueDate: i.dueDate,
        status: i.status,
        fine: i.fine,
      }));

      await db.$disconnect();
      return NextResponse.json(result);
    }

    const issues = await db.bookIssue.findMany({
      where: { studentId: { in: studentIds }, status: { in: ['ISSUED', 'OVERDUE'] } },
      include: {
        book: { select: { title: true, author: true, category: true, isbn: true } },
      },
      orderBy: { dueDate: 'asc' },
    });

    // Update overdue status
    const now = new Date();
    for (const issue of issues) {
      if (new Date(issue.dueDate) < now && issue.status === 'ISSUED') {
        await db.bookIssue.update({
          where: { id: issue.id },
          data: { status: 'OVERDUE', fine: Math.ceil((now.getTime() - new Date(issue.dueDate).getTime()) / (1000 * 60 * 60 * 24)) * 5 },
        });
        issue.status = 'OVERDUE';
      }
    }

    const result = issues.map(i => ({
      id: i.id,
      bookTitle: i.book.title,
      bookAuthor: i.book.author,
      bookCategory: i.book.category,
      issuedDate: i.issuedDate,
      dueDate: i.dueDate,
      status: i.status,
      fine: i.fine,
    }));

    await db.$disconnect();
    return NextResponse.json(result);
  } catch (error) {
    console.error('My books fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
