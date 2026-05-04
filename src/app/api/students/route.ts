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

    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = { isActive: true };

    // Parents can only see their own children
    if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent) where.parentId = parent.id;
    }

    // Teachers can only see students in their assigned classes
    if (auth.role === 'TEACHER') {
      const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
      if (teacher) {
        const assignments = await db.teacherClassAssignment.findMany({
          where: { teacherId: teacher.id },
          select: { classId: true },
        });
        if (classId) {
          const allowedClassIds = assignments.map(a => a.classId);
          if (!allowedClassIds.includes(classId)) {
            return NextResponse.json({ message: 'Access denied' }, { status: 403 });
          }
          where.classId = classId;
        } else {
          where.classId = { in: assignments.map(a => a.classId) };
        }
      }
    } else if (classId) {
      where.classId = classId;
    }

    if (search) {
      where.user = { name: { contains: search } };
    }

    const students = await db.studentProfile.findMany({
      where,
      include: {
        user: { select: { name: true, email: true, phone: true } },
        class: true,
        parent: { include: { user: { select: { name: true, phone: true } } } },
      },
      orderBy: { rollNumber: 'asc' },
    });

    // Flatten for frontend consumption
    const flat = students.map(s => ({
      id: s.id,
      userId: s.userId,
      name: s.user.name,
      email: s.user.email,
      phone: s.user.phone,
      admissionNo: s.admissionNo,
      rollNumber: s.rollNumber,
      gender: s.gender,
      dateOfBirth: s.dateOfBirth,
      className: `${s.class.name} - ${s.class.section}`,
      classId: s.class.id,
      section: s.class.section,
      parentName: s.parent?.user.name || null,
      parentId: s.parentId,
      isActive: s.isActive,
    }));

    return NextResponse.json(flat);
  } catch (error) {
    console.error('Students list error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth || (auth.role !== 'ADMIN' && auth.role !== 'TEACHER')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, phone, dateOfBirth, gender, classId, parentId, address, bloodGroup } = body;

    if (!name || !email || !dateOfBirth || !classId) {
      return NextResponse.json({ message: 'Name, email, date of birth, and class are required' }, { status: 400 });
    }

    // Generate admission number
    const count = await db.studentProfile.count();
    const admissionNo = `ADM${String(count + 1).padStart(3, '0')}`;

    // Get roll number (last in class + 1)
    const lastStudent = await db.studentProfile.findFirst({
      where: { classId },
      orderBy: { rollNumber: 'desc' },
    });
    const rollNumber = lastStudent ? String(parseInt(lastStudent.rollNumber) + 1) : '1';

    // Create user and student profile
    const user = await db.user.create({
      data: {
        email,
        name,
        phone: phone || null,
        role: 'STUDENT',
      },
    });

    const student = await db.studentProfile.create({
      data: {
        userId: user.id,
        admissionNo,
        rollNumber,
        dateOfBirth: new Date(dateOfBirth),
        gender: gender || 'MALE',
        classId,
        parentId: parentId || null,
        address: address || null,
        bloodGroup: bloodGroup || null,
      },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        class: true,
      },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error: any) {
    console.error('Create student error:', error);
    if (error.code === 'P2002') {
      return NextResponse.json({ message: 'A student with this email already exists' }, { status: 409 });
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
