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
    const status = searchParams.get('status');

    let where: Record<string, unknown> = {};

    if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent) {
        const children = await db.studentProfile.findMany({
          where: { parentId: parent.id },
          select: { id: true },
        });
        where.studentId = { in: children.map(c => c.id) };
      }
    }

    if (auth.role === 'STUDENT') {
      const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (student) where.studentId = student.id;
    }

    if (classId) {
      const studentFilter: Record<string, unknown> = { classId };
      if (where.studentId) {
        where.studentId = { ...(where.studentId as object), ...studentFilter };
      } else {
        where.student = studentFilter;
      }
    }

    if (status) where.status = status;

    const payments = await db.feePayment.findMany({
      where,
      include: {
        student: {
          include: {
            user: { select: { name: true } },
            class: { select: { name: true, section: true } },
          },
        },
        feeStructure: true,
      },
      orderBy: { dueDate: 'desc' },
      take: 100,
    });

    // Flatten for frontend
    const flat = payments.map(p => ({
      id: p.id,
      studentId: p.studentId,
      studentName: p.student?.user?.name || 'Unknown',
      admissionNo: p.student?.admissionNo || '',
      className: p.student?.class ? `${p.student.class.name}-${p.student.class.section}` : '',
      feeName: p.feeStructure?.name || 'Fee',
      feeStructureId: p.feeStructureId,
      amount: p.amount,
      dueDate: p.dueDate,
      paidDate: p.paidDate,
      status: p.status,
      paymentMethod: p.paymentMethod,
      receiptNo: p.receiptNo,
      remarks: p.remarks,
    }));

    return NextResponse.json(flat);
  } catch (error) {
    console.error('Fees error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
