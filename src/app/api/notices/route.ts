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

    let where: Record<string, unknown> = { isPublished: true };

    // Filter by target audience based on role
    if (auth.role === 'TEACHER') {
      where.targetAudience = { in: ['ALL', 'TEACHERS'] };
    } else if (auth.role === 'PARENT') {
      where.targetAudience = { in: ['ALL', 'PARENTS'] };
    } else if (auth.role === 'STUDENT') {
      where.targetAudience = { in: ['ALL', 'STUDENTS'] };
    }

    const notices = await db.notice.findMany({
      where,
      include: {
        author: { select: { name: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json(notices);
  } catch (error) {
    console.error('Notices error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth || auth.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Only admin can create notices' }, { status: 403 });
    }

    const body = await request.json();
    const { title, content, priority, targetAudience } = body;

    if (!title || !content) {
      return NextResponse.json({ message: 'Title and content are required' }, { status: 400 });
    }

    const notice = await db.notice.create({
      data: {
        title,
        content,
        priority: priority || 'MEDIUM',
        targetAudience: targetAudience || 'ALL',
        authorId: auth.userId,
      },
      include: { author: { select: { name: true } } },
    });

    return NextResponse.json(notice, { status: 201 });
  } catch (error) {
    console.error('Create notice error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
