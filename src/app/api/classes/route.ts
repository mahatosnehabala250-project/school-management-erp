import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const classes = await db.class.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { students: true } },
      },
      orderBy: [{ grade: 'asc' }, { section: 'asc' }],
    });
    return NextResponse.json(classes);
  } catch (error) {
    console.error('Classes error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
