import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

function getDb() {
  // Create a fresh client to avoid stale model caching in dev server
  return new PrismaClient({ log: ['warn'] });
}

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

// GET - Fetch messages (inbox, conversation, or all)
export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const db = getDb();
    const { searchParams } = new URL(request.url);
    const conversationUserId = searchParams.get('conversation');

    let messages;

    if (conversationUserId) {
      messages = await db.message.findMany({
        where: {
          OR: [
            { AND: [{ senderId: auth.userId }, { receiverId: conversationUserId }] },
            { AND: [{ senderId: conversationUserId }, { receiverId: auth.userId }] },
          ],
        },
        include: {
          sender: { select: { id: true, name: true, email: true, role: true } },
          receiver: { select: { id: true, name: true, email: true, role: true } },
        },
        orderBy: { createdAt: 'asc' },
      });

      const unreadIds = messages
        .filter(m => m.senderId === conversationUserId && m.status === 'SENT')
        .map(m => m.id);

      if (unreadIds.length > 0) {
        await db.message.updateMany({
          where: { id: { in: unreadIds } },
          data: { status: 'READ' },
        });
        messages = messages.map(m =>
          m.senderId === conversationUserId && m.status === 'SENT'
            ? { ...m, status: 'READ' as const }
            : m
        );
      }
    } else {
      messages = await db.message.findMany({
        where: {
          OR: [
            { receiverId: auth.userId },
            { isBroadcast: true },
          ],
          status: { not: 'ARCHIVED' },
        },
        include: {
          sender: { select: { id: true, name: true, email: true, role: true } },
          receiver: { select: { id: true, name: true, email: true, role: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      const unreadReceivedIds = messages
        .filter(m => m.senderId !== auth.userId && m.status === 'SENT' && !m.isBroadcast)
        .map(m => m.id);

      if (unreadReceivedIds.length > 0) {
        await db.message.updateMany({
          where: { id: { in: unreadReceivedIds } },
          data: { status: 'READ' },
        });
        messages = messages.map(m =>
          unreadReceivedIds.includes(m.id)
            ? { ...m, status: 'READ' as const }
            : m
        );
      }
    }

    await db.$disconnect();

    const flat = messages.map(m => ({
      id: m.id,
      senderId: m.senderId,
      receiverId: m.receiverId,
      sender: m.sender,
      receiver: m.receiver,
      subject: m.subject,
      content: m.content,
      priority: m.priority,
      status: m.status,
      isBroadcast: m.isBroadcast,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
    }));

    return NextResponse.json(flat);
  } catch (error) {
    console.error('Messages fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// POST - Send a new message
export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const db = getDb();
    const body = await request.json();
    const { receiverId, subject, content, priority, isBroadcast } = body;

    if (!content || content.trim().length === 0) {
      await db.$disconnect();
      return NextResponse.json({ message: 'Message content is required' }, { status: 400 });
    }

    if (!isBroadcast && receiverId) {
      const receiver = await db.user.findUnique({ where: { id: receiverId } });
      if (!receiver) {
        await db.$disconnect();
        return NextResponse.json({ message: 'Receiver not found' }, { status: 404 });
      }
    }

    const message = await db.message.create({
      data: {
        senderId: auth.userId,
        receiverId: isBroadcast ? null : (receiverId || null),
        subject: subject || null,
        content: content.trim(),
        priority: priority || 'NORMAL',
        isBroadcast: !!isBroadcast,
      },
      include: {
        sender: { select: { id: true, name: true, email: true, role: true } },
        receiver: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    await db.$disconnect();
    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error('Message send error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
