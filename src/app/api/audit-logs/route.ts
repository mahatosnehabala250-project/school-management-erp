import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/jwt';
import { getAuditLogs, getAuditStats } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const payload = getUserFromRequest(request);
    if (!payload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Only ADMIN can view audit logs
    if (payload.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'Access denied. Admin privileges required.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const view = searchParams.get('view');

    if (view === 'stats') {
      const stats = getAuditStats();
      return NextResponse.json(stats);
    }

    // Paginated logs
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = (page - 1) * limit;
    const userId = searchParams.get('userId') || undefined;
    const action = searchParams.get('action') || undefined;
    const resource = searchParams.get('resource') || undefined;

    const { logs, total } = getAuditLogs({
      userId,
      action: action as any,
      resource,
      limit,
      offset,
    });

    return NextResponse.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Audit logs error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
