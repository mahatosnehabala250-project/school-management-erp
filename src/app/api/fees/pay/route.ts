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

export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth || (auth.role !== 'ADMIN' && auth.role !== 'PARENT')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { paymentId, paymentMethod, amount } = body;

    if (!paymentId) {
      return NextResponse.json({ message: 'Payment ID is required' }, { status: 400 });
    }

    const payment = await db.feePayment.findUnique({ where: { id: paymentId } });
    if (!payment) return NextResponse.json({ message: 'Payment not found' }, { status: 404 });

    // Parents can only pay their own children's fees
    if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent) {
        const child = await db.studentProfile.findFirst({
          where: { parentId: parent.id, id: payment.studentId },
        });
        if (!child) return NextResponse.json({ message: 'Access denied' }, { status: 403 });
      }
    }

    const receiptNo = `RCP${Date.now()}`;

    const updated = await db.feePayment.update({
      where: { id: paymentId },
      data: {
        status: 'PAID',
        paidDate: new Date(),
        paymentMethod: paymentMethod || 'CASH',
        amount: amount || payment.amount,
        receiptNo,
      },
      include: {
        student: { include: { user: { select: { name: true } } } },
        feeStructure: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Fee pay error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
