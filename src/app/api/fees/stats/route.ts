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

    const user = await db.user.findUnique({ where: { id: auth.userId } });
    if (!user) return NextResponse.json({ message: 'User not found' }, { status: 401 });

    // ADMIN: sees all global school-wide fee totals
    if (user.role === 'ADMIN') {
      const totalCollected = await db.feePayment.aggregate({
        where: { status: 'PAID' },
        _sum: { amount: true },
      });
      const totalPending = await db.feePayment.aggregate({
        where: { status: 'UNPAID' },
        _sum: { amount: true },
      });
      const unpaidStudents = await db.feePayment.groupBy({
        by: ['studentId'],
        where: { status: 'UNPAID' },
      });
      const totalPayments = await db.feePayment.count();
      const paidPayments = await db.feePayment.count({ where: { status: 'PAID' } });

      return NextResponse.json({
        totalCollected: totalCollected._sum.amount || 0,
        totalPending: totalPending._sum.amount || 0,
        unpaidStudents: unpaidStudents.length,
        totalPayments,
        paidPayments,
        unpaidPayments: totalPayments - paidPayments,
      });
    }

    // TEACHER: no access to fee stats
    if (user.role === 'TEACHER') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // PARENT: see only their children's fee totals
    if (user.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (!parent) return NextResponse.json({ message: 'Parent profile not found' }, { status: 404 });

      const childIds = (await db.studentProfile.findMany({
        where: { parentId: parent.id, isActive: true },
        select: { id: true },
      })).map(c => c.id);

      const totalCollected = await db.feePayment.aggregate({
        where: { status: 'PAID', studentId: { in: childIds } },
        _sum: { amount: true },
      });
      const totalPending = await db.feePayment.aggregate({
        where: { status: 'UNPAID', studentId: { in: childIds } },
        _sum: { amount: true },
      });
      const unpaidStudents = await db.feePayment.groupBy({
        by: ['studentId'],
        where: { status: 'UNPAID', studentId: { in: childIds } },
      });
      const totalPayments = await db.feePayment.count({ where: { studentId: { in: childIds } } });
      const paidPayments = await db.feePayment.count({ where: { status: 'PAID', studentId: { in: childIds } } });

      return NextResponse.json({
        totalCollected: totalCollected._sum.amount || 0,
        totalPending: totalPending._sum.amount || 0,
        unpaidStudents: unpaidStudents.length,
        totalPayments,
        paidPayments,
        unpaidPayments: totalPayments - paidPayments,
      });
    }

    // STUDENT: see only their own fee totals
    if (user.role === 'STUDENT') {
      const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (!student) return NextResponse.json({ message: 'Student profile not found' }, { status: 404 });

      const totalCollected = await db.feePayment.aggregate({
        where: { status: 'PAID', studentId: student.id },
        _sum: { amount: true },
      });
      const totalPending = await db.feePayment.aggregate({
        where: { status: 'UNPAID', studentId: student.id },
        _sum: { amount: true },
      });
      const unpaidPayments = await db.feePayment.count({ where: { status: 'UNPAID', studentId: student.id } });
      const totalPayments = await db.feePayment.count({ where: { studentId: student.id } });
      const paidPayments = await db.feePayment.count({ where: { status: 'PAID', studentId: student.id } });

      return NextResponse.json({
        totalCollected: totalCollected._sum.amount || 0,
        totalPending: totalPending._sum.amount || 0,
        unpaidStudents: unpaidPayments > 0 ? 1 : 0,
        totalPayments,
        paidPayments,
        unpaidPayments: totalPayments - paidPayments,
      });
    }

    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  } catch (error) {
    console.error('Fee stats error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
