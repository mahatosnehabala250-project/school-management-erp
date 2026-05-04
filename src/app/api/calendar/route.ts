import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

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

    const db = new PrismaClient();

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    const where: Record<string, unknown> = {};
    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      where.startDate = { gte: startDate, lte: endDate };
    } else if (year) {
      const startDate = new Date(parseInt(year), 0, 1);
      const endDate = new Date(parseInt(year), 11, 31, 23, 59, 59);
      where.startDate = { gte: startDate, lte: endDate };
    }

    const events = await db.calendarEvent.findMany({
      where,
      orderBy: { startDate: 'asc' },
    });

    await db.$disconnect();
    return NextResponse.json(events);
  } catch (error) {
    console.error('Calendar fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'ADMIN') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const db = new PrismaClient();
    const body = await request.json();
    const { title, description, eventType, startDate, endDate, isAllDay, color } = body;

    if (!title || !startDate) {
      return NextResponse.json({ message: 'Title and start date are required' }, { status: 400 });
    }

    const event = await db.calendarEvent.create({
      data: {
        title,
        description: description || null,
        eventType: eventType || 'EVENT',
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        isAllDay: isAllDay ?? true,
        color: color || '#059669',
      },
    });

    await db.$disconnect();
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error('Calendar create error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
