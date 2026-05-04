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

// PUT - Approve or reject leave (ADMIN/TEACHER only)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'ADMIN' && auth.role !== 'TEACHER') {
      return NextResponse.json({ message: 'Only admins and teachers can approve leaves' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body; // 'APPROVED' or 'REJECTED'

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ message: 'Invalid status' }, { status: 400 });
    }

    const leave = await db.leaveRequest.update({
      where: { id },
      data: {
        status,
        approvedBy: auth.userId,
        approvedAt: new Date(),
      },
    });

    return NextResponse.json(leave);
  } catch (error) {
    console.error('Leave update error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
