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

    if (auth.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const structures = await db.feeStructure.findMany({
      where: { isActive: true },
      include: {
        class: true,
        _count: { select: { payments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(structures);
  } catch (error) {
    console.error('Fee structures error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth || auth.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, classId, amount, frequency } = body;

    if (!name || !classId || !amount) {
      return NextResponse.json({ message: 'Name, class, and amount are required' }, { status: 400 });
    }

    const structure = await db.feeStructure.create({
      data: {
        name,
        description: description || null,
        classId,
        amount,
        frequency: frequency || 'MONTHLY',
      },
      include: { class: true },
    });

    return NextResponse.json(structure, { status: 201 });
  } catch (error) {
    console.error('Create fee structure error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
