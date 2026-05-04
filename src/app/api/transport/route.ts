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

// GET - List transport routes
export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const db = new PrismaClient();

    if (auth.role === 'STUDENT') {
      const profile = await db.studentProfile.findUnique({
        where: { userId: auth.userId },
        include: {
          transportAssignments: {
            include: { route: true },
            where: { status: 'ACTIVE' },
          },
        },
      });
      if (!profile) { await db.$disconnect(); return NextResponse.json([]); }

      const assignments = profile.transportAssignments.map(a => ({
        id: a.id,
        routeId: a.route.id,
        routeName: a.route.name,
        busNumber: a.route.busNumber,
        driverName: a.route.driverName,
        driverPhone: a.route.driverPhone,
        vehicleType: a.route.vehicleType,
        pickupPoint: a.pickupPoint,
        dropPoint: a.dropPoint,
        fee: a.fee,
        status: a.status,
      }));

      await db.$disconnect();
      return NextResponse.json(assignments);
    }

    if (auth.role === 'PARENT') {
      const profile = await db.parentProfile.findUnique({
        where: { userId: auth.userId },
        include: {
          children: {
            include: {
              transportAssignments: {
                include: { route: true },
                where: { status: 'ACTIVE' },
              },
              user: { select: { name: true } },
            },
          },
        },
      });
      if (!profile) { await db.$disconnect(); return NextResponse.json([]); }

      const assignments = profile.children.flatMap(child =>
        child.transportAssignments.map(a => ({
          id: a.id,
          studentId: child.id,
          studentName: child.user.name,
          routeId: a.route.id,
          routeName: a.route.name,
          busNumber: a.route.busNumber,
          driverName: a.route.driverName,
          driverPhone: a.route.driverPhone,
          vehicleType: a.route.vehicleType,
          pickupPoint: a.pickupPoint,
          dropPoint: a.dropPoint,
          fee: a.fee,
          status: a.status,
        }))
      );

      await db.$disconnect();
      return NextResponse.json(assignments);
    }

    // ADMIN/TEACHER: list all routes with student counts
    const routes = await db.transportRoute.findMany({
      where: { isActive: true },
      include: {
        assignments: {
          where: { status: 'ACTIVE' },
          include: {
            student: {
              select: {
                id: true,
                user: { select: { name: true } },
                rollNumber: true,
                class: { select: { name: true, section: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const result = routes.map(r => ({
      id: r.id,
      name: r.name,
      busNumber: r.busNumber,
      driverName: r.driverName,
      driverPhone: r.driverPhone,
      capacity: r.capacity,
      vehicleType: r.vehicleType,
      studentCount: r.assignments.length,
      students: r.assignments.map(a => ({
        id: a.student.id,
        name: a.student.user.name,
        rollNumber: a.student.rollNumber,
        className: `${a.student.class.name}-${a.student.class.section}`,
        pickupPoint: a.pickupPoint,
        dropPoint: a.dropPoint,
        assignmentId: a.id,
      })),
    }));

    await db.$disconnect();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Transport fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// POST - Create new route (admin only)
export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'ADMIN') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const db = new PrismaClient();
    const body = await request.json();
    const { name, busNumber, driverName, driverPhone, capacity, vehicleType } = body;

    if (!name || !busNumber || !driverName || !driverPhone || !capacity) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
    }

    const route = await db.transportRoute.create({
      data: {
        name,
        busNumber,
        driverName,
        driverPhone,
        capacity: parseInt(capacity),
        vehicleType: vehicleType || 'BUS',
      },
    });

    await db.$disconnect();
    return NextResponse.json(route, { status: 201 });
  } catch (error) {
    console.error('Transport create error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
