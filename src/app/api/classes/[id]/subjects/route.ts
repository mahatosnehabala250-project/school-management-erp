import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const classSubjects = await db.classSubject.findMany({
      where: { classId: id },
      include: {
        subject: { select: { id: true, name: true, code: true } },
      },
      orderBy: { subject: { name: 'asc' } },
    });
    return NextResponse.json(classSubjects.map(cs => cs.subject));
  } catch (error) {
    console.error('Class subjects error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
