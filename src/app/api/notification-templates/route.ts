import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

function getUserFromRequest(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const decoded = Buffer.from(authHeader.split(' ')[1], 'base64').toString('utf-8');
    const [userId, role] = decoded.split(':');
    return { userId, role };
  } catch {
    return null;
  }
}

// GET /api/notification-templates?type=&category=
export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    // Admin only
    if (auth.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }

    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const category = url.searchParams.get('category');

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (category) where.category = category;

    const templates = await db.notificationTemplate.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    await db.$disconnect();
    return NextResponse.json(templates);
  } catch (error) {
    console.error('Notification templates error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  } finally {
    await db.$disconnect();
  }
}

// POST /api/notification-templates
export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    // Admin only
    if (auth.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }

    const body = await request.json();
    const { name, type, subject, body: templateBody, variables, isActive, category } = body;

    if (!name || !type || !templateBody) {
      return NextResponse.json(
        { message: 'Name, type, and body are required' },
        { status: 400 }
      );
    }

    const validTypes = ['SMS', 'EMAIL', 'PUSH', 'IN_APP'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { message: 'Invalid type. Must be SMS, EMAIL, PUSH, or IN_APP' },
        { status: 400 }
      );
    }

    const validCategories = ['FEE', 'ATTENDANCE', 'EXAM', 'GENERAL', 'TRANSPORT'];
    if (category && !validCategories.includes(category)) {
      return NextResponse.json(
        { message: 'Invalid category. Must be FEE, ATTENDANCE, EXAM, GENERAL, or TRANSPORT' },
        { status: 400 }
      );
    }

    // Extract variables from body if not provided
    const extractedVars = variables && variables.length > 0
      ? variables
      : (templateBody.match(/\{\{(\w+)\}\}/g) || []).map((v: string) => v.replace(/[{}]/g, ''));

    const template = await db.notificationTemplate.create({
      data: {
        name,
        type,
        subject: subject || null,
        body: templateBody,
        variables: JSON.stringify(extractedVars),
        isActive: isActive !== undefined ? isActive : true,
        category: category || 'GENERAL',
      },
    });

    await db.$disconnect();
    return NextResponse.json(template, { status: 201 });
  } catch (error) {
    console.error('Create notification template error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  } finally {
    await db.$disconnect();
  }
}
