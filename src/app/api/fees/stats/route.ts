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
  } catch (error) {
    console.error('Fee stats error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
