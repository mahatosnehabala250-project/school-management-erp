import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/jwt';

// GET /api/teachers - List all teachers (admin only)
export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'ADMIN') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const teachers = await db.teacherProfile.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, isActive: true, avatar: true } },
        classAssignments: {
          include: { class: { select: { id: true, name: true, section: true, grade: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Flatten for frontend
    const flattened = teachers.map((t) => ({
      id: t.id,
      userId: t.user.id,
      name: t.user.name,
      email: t.user.email,
      phone: t.user.phone,
      avatar: t.user.avatar,
      employeeId: t.employeeId,
      qualification: t.qualification,
      specialization: t.specialization,
      isActive: t.user.isActive,
      assignedClasses: t.classAssignments.map((ca) => ({
        id: ca.class.id,
        name: ca.class.name,
        section: ca.class.section,
        grade: ca.class.grade,
        isClassTeacher: ca.isClassTeacher,
      })),
      totalClasses: t.classAssignments.length,
    }));

    return NextResponse.json(flattened);
  } catch (error) {
    console.error('Teachers fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
