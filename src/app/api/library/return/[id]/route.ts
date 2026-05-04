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

// PUT - Return book (admin only)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'ADMIN') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const { id } = await params;
    const db = new PrismaClient();
    const body = await request.json();
    const { fine: fineInput } = body;

    const issue = await db.bookIssue.findUnique({ where: { id } });
    if (!issue) { await db.$disconnect(); return NextResponse.json({ message: 'Issue not found' }, { status: 404 }); }
    if (issue.status === 'RETURNED') {
      return NextResponse.json({ message: 'Book already returned' }, { status: 400 });
    }

    // Calculate fine: ₹5 per day overdue
    let fine = parseFloat(fineInput) || 0;
    if (!fineInput) {
      const now = new Date();
      const due = new Date(issue.dueDate);
      const daysOverdue = Math.max(0, Math.ceil((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)));
      fine = daysOverdue * 5;
    }

    const updatedIssue = await db.bookIssue.update({
      where: { id },
      data: {
        returnedDate: new Date(),
        status: 'RETURNED',
        fine,
        remarks: body.remarks || null,
      },
      include: {
        book: { select: { title: true } },
        student: { select: { user: { select: { name: true } } } },
      },
    });

    // Increase available copies
    await db.book.update({
      where: { id: issue.bookId },
      data: { availableCopies: { increment: 1 } },
    });

    await db.$disconnect();
    return NextResponse.json(updatedIssue);
  } catch (error) {
    console.error('Book return error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
