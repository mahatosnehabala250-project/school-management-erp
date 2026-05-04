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

// POST - Issue book to student (admin only)
export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'ADMIN') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const db = new PrismaClient();
    const body = await request.json();
    const { bookId, studentId, dueDate } = body;

    if (!bookId || !studentId || !dueDate) {
      return NextResponse.json({ message: 'Book, student, and due date are required' }, { status: 400 });
    }

    // Check book availability
    const book = await db.book.findUnique({ where: { id: bookId } });
    if (!book) return NextResponse.json({ message: 'Book not found' }, { status: 404 });
    if (book.availableCopies <= 0) {
      return NextResponse.json({ message: 'No copies available' }, { status: 400 });
    }

    // Check if student already has this book issued
    const existingIssue = await db.bookIssue.findFirst({
      where: { bookId, studentId, status: { in: ['ISSUED', 'OVERDUE'] } },
    });
    if (existingIssue) {
      return NextResponse.json({ message: 'Student already has this book issued' }, { status: 400 });
    }

    const issue = await db.bookIssue.create({
      data: {
        bookId,
        studentId,
        issuedDate: new Date(),
        dueDate: new Date(dueDate),
        status: 'ISSUED',
        fine: 0,
      },
    });

    // Decrease available copies
    await db.book.update({
      where: { id: bookId },
      data: { availableCopies: { decrement: 1 } },
    });

    await db.$disconnect();
    return NextResponse.json(issue, { status: 201 });
  } catch (error) {
    console.error('Book issue error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
