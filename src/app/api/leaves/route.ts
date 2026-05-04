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

// GET - Fetch leave requests (role-filtered)
export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const db = new PrismaClient();
    let leaves;

    if (auth.role === 'STUDENT') {
      const profile = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (!profile) { await db.$disconnect(); return NextResponse.json([]); }
      leaves = await db.leaveRequest.findMany({
        where: { studentId: profile.id },
        include: { student: { select: { user: { select: { name: true } }, rollNumber: true } } },
        orderBy: { createdAt: 'desc' },
      });
    } else if (auth.role === 'PARENT') {
      const profile = await db.parentProfile.findUnique({
        where: { userId: auth.userId },
        include: { children: { select: { id: true } } },
      });
      if (!profile) { await db.$disconnect(); return NextResponse.json([]); }
      const childIds = profile.children.map(c => c.id);
      leaves = await db.leaveRequest.findMany({
        where: { studentId: { in: childIds } },
        include: { student: { select: { user: { select: { name: true } }, rollNumber: true } } },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      // ADMIN/TEACHER sees all leaves
      leaves = await db.leaveRequest.findMany({
        include: {
          student: {
            select: {
              user: { select: { name: true } },
              rollNumber: true,
              class: { select: { name: true, section: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    const flattened = leaves.map(l => ({
      id: l.id,
      studentName: l.student.user.name,
      rollNumber: l.student.rollNumber,
      className: l.student.class ? `${l.student.class.name}-${l.student.class.section}` : '',
      startDate: l.startDate,
      endDate: l.endDate,
      reason: l.reason,
      status: l.status,
      approvedBy: l.approvedBy,
      approvedAt: l.approvedAt,
      createdAt: l.createdAt,
    }));

    await db.$disconnect();
    return NextResponse.json(flattened);
  } catch (error) {
    console.error('Leaves fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// POST - Create new leave request (STUDENT/PARENT only)
export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'STUDENT' && auth.role !== 'PARENT') {
      return NextResponse.json({ message: 'Only students and parents can request leave' }, { status: 403 });
    }

    const db = new PrismaClient();
    const body = await request.json();
    const { startDate, endDate, reason } = body;

    if (!startDate || !endDate || !reason) {
      return NextResponse.json({ message: 'Start date, end date, and reason are required' }, { status: 400 });
    }

    let studentId;
    if (auth.role === 'STUDENT') {
      const profile = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (!profile) return NextResponse.json({ message: 'Student profile not found' }, { status: 404 });
      studentId = profile.id;
    } else {
      // Parent - use first child or accept studentId from body
      studentId = body.studentId;
      if (!studentId) {
        const profile = await db.parentProfile.findUnique({
          where: { userId: auth.userId },
          include: { children: { select: { id: true }, take: 1 } },
        });
        if (!profile || profile.children.length === 0) return NextResponse.json({ message: 'No children found' }, { status: 404 });
        studentId = profile.children[0].id;
      }
    }

    const leave = await db.leaveRequest.create({
      data: {
        studentId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
        status: 'PENDING',
      },
    });

    await db.$disconnect();
    return NextResponse.json(leave, { status: 201 });
  } catch (error) {
    console.error('Leave create error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
