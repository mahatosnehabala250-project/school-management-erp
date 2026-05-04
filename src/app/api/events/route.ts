import { NextResponse } from 'next/server';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require('@prisma/client');

function getUserFromRequest(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const decoded = Buffer.from(authHeader.split(' ')[1], 'base64').toString('utf-8');
    const parts = decoded.split(':');
    const userId = parts[0];
    const role = parts[1];
    return { userId, role };
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const db = new PrismaClient();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const type = searchParams.get('type');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (type) where.eventType = type;

    const events = await db.schoolEvent.findMany({
      where,
      orderBy: { eventDate: 'desc' },
    });

    await db.$disconnect();
    return NextResponse.json(events);
  } catch (error) {
    console.error('Events fetch error:', error);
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

    const {
      title,
      description,
      eventType,
      eventDate,
      venue,
      organizer,
      status,
      images,
      highlights,
    } = body;

    if (!title || !eventDate) {
      await db.$disconnect();
      return NextResponse.json({ message: 'Title and event date are required' }, { status: 400 });
    }

    const event = await db.schoolEvent.create({
      data: {
        title,
        description: description || null,
        eventType: eventType || 'CULTURAL',
        eventDate: new Date(eventDate),
        venue: venue || null,
        organizer: organizer || null,
        status: status || 'UPCOMING',
        images: images ? (typeof images === 'string' ? images : JSON.stringify(images)) : '[]',
        highlights: highlights ? (typeof highlights === 'string' ? highlights : JSON.stringify(highlights)) : null,
      },
    });

    await db.$disconnect();
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error('Events create error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
