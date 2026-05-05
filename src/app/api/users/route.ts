import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

function getUserFromRequest(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const decoded = Buffer.from(authHeader.split(' ')[1], 'base64').toString('utf-8');
    const parts = decoded.split(':');
    const userId = parts[0];
    const role = parts[1];
    return { userId, role };
  } catch {
    return null;
  }
}

// GET /api/users - List users available for messaging (all active users except self)
export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    if (auth.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const db = new PrismaClient();
    try {
    const users = await db.user.findMany({
      where: {
        id: { not: auth.userId },
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(users);
    } finally {
      await db.$disconnect();
    }
  } catch (error) {
    console.error('Users fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
