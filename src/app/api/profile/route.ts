import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Helper to extract user from token
function getUserFromRequest(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId, role] = decoded.split(':');
    return { userId, role };
  } catch {
    return null;
  }
}

// GET /api/profile - Get current user's full profile
export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const user = await db.user.findUnique({
      where: { id: auth.userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        avatar: true,
        isActive: true,
        createdAt: true,
        teacherProfile: {
          select: {
            employeeId: true,
            qualification: true,
            specialization: true,
          },
        },
        parentProfile: {
          select: {
            occupation: true,
            address: true,
            children: {
              select: {
                id: true,
                rollNumber: true,
                admissionNo: true,
                user: { select: { name: true } },
                class: { select: { name: true, section: true } },
              },
            },
          },
        },
        studentProfile: {
          select: {
            rollNumber: true,
            admissionNo: true,
            dateOfBirth: true,
            gender: true,
            bloodGroup: true,
            address: true,
            admissionDate: true,
            class: {
              select: { name: true, section: true, grade: true },
            },
            parent: {
              select: {
                user: { select: { name: true, phone: true } },
              },
            },
          },
        },
      },
    });

    if (!user) return NextResponse.json({ message: 'User not found' }, { status: 404 });

    return NextResponse.json(user);
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/profile - Update current user's profile
export async function PUT(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { name, phone, address } = body;

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ message: 'Name is required' }, { status: 400 });
    }

    const updatedUser = await db.user.update({
      where: { id: auth.userId },
      data: { name: name.trim(), phone },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        avatar: true,
        isActive: true,
      },
    });

    // Also update profile-specific address field
    if (address !== undefined && address !== null) {
      if (auth.role === 'PARENT') {
        await db.parentProfile.update({
          where: { userId: auth.userId },
          data: { address },
        });
      }
      if (auth.role === 'STUDENT') {
        await db.studentProfile.update({
          where: { userId: auth.userId },
          data: { address },
        });
      }
    }

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
