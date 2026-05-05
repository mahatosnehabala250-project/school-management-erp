import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getUserFromRequest } from '@/lib/jwt';

// GET - List books with availability
export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const db = new PrismaClient();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    const where: Record<string, unknown> = { isActive: true };
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { author: { contains: search } },
        { isbn: { contains: search } },
      ];
    }

    const books = await db.book.findMany({
      where,
      orderBy: { title: 'asc' },
    });

    await db.$disconnect();
    return NextResponse.json(books);
  } catch (error) {
    console.error('Library fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// POST - Add new book (admin only)
export async function POST(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'ADMIN') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const db = new PrismaClient();
    const body = await request.json();
    const { title, author, isbn, category, totalCopies, shelfLocation, publisher, publishedYear } = body;

    if (!title || !author) {
      return NextResponse.json({ message: 'Title and author are required' }, { status: 400 });
    }

    const book = await db.book.create({
      data: {
        title,
        author,
        isbn: isbn || null,
        category: category || 'FICTION',
        totalCopies: parseInt(totalCopies) || 1,
        availableCopies: parseInt(totalCopies) || 1,
        shelfLocation: shelfLocation || null,
        publisher: publisher || null,
        publishedYear: publishedYear ? parseInt(publishedYear) : null,
      },
    });

    await db.$disconnect();
    return NextResponse.json(book, { status: 201 });
  } catch (error) {
    console.error('Library create error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
