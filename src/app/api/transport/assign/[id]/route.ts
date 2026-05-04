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

// PUT - Update transport assignment (admin only)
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
    const { pickupPoint, dropPoint, fee, status } = body;

    const existing = await db.transportAssignment.findUnique({ where: { id } });
    if (!existing) { await db.$disconnect(); return NextResponse.json({ message: 'Assignment not found' }, { status: 404 }); }

    const assignment = await db.transportAssignment.update({
      where: { id },
      data: {
        ...(pickupPoint !== undefined && { pickupPoint }),
        ...(dropPoint !== undefined && { dropPoint }),
        ...(fee !== undefined && { fee: parseFloat(fee) }),
        ...(status !== undefined && { status }),
      },
      include: {
        student: { select: { user: { select: { name: true } } } },
        route: { select: { name: true } },
      },
    });

    await db.$disconnect();
    return NextResponse.json(assignment);
  } catch (error) {
    console.error('Transport assignment update error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
