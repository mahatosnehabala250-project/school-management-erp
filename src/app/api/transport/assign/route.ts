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

// POST - Assign student to route (admin only)
export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'ADMIN') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const db = new PrismaClient();
    const body = await request.json();
    const { studentId, routeId, pickupPoint, dropPoint, fee } = body;

    if (!studentId || !routeId || !pickupPoint || !dropPoint) {
      return NextResponse.json({ message: 'Student, route, pickup point, and drop point are required' }, { status: 400 });
    }

    // Check capacity
    const route = await db.transportRoute.findUnique({
      where: { id: routeId },
      include: {
        assignments: { where: { status: 'ACTIVE' } },
      },
    });
    if (!route) return NextResponse.json({ message: 'Route not found' }, { status: 404 });
    if (route.assignments.length >= route.capacity) {
      return NextResponse.json({ message: 'Route is at full capacity' }, { status: 400 });
    }

    // Check if student already has an active assignment
    const existing = await db.transportAssignment.findFirst({
      where: { studentId, status: 'ACTIVE' },
    });
    if (existing) {
      // Deactivate old assignment
      await db.transportAssignment.update({
        where: { id: existing.id },
        data: { status: 'INACTIVE' },
      });
    }

    const assignment = await db.transportAssignment.create({
      data: {
        studentId,
        routeId,
        pickupPoint,
        dropPoint,
        fee: parseFloat(fee) || 0,
        status: 'ACTIVE',
      },
      include: {
        student: { select: { user: { select: { name: true } } } },
        route: { select: { name: true } },
      },
    });

    await db.$disconnect();
    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    console.error('Transport assign error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
