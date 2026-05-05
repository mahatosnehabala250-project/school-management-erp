import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest, signToken } from '@/lib/jwt';
import { logAudit } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const payload = getUserFromRequest(request);
    if (!payload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        avatar: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ message: 'User not found or inactive' }, { status: 401 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST /api/auth/me — Refresh the access token using valid refresh token
 */
export async function POST(request: Request) {
  try {
    const payload = getUserFromRequest(request);
    if (!payload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Verify user still exists and is active
    const user = await db.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, email: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ message: 'User not found or inactive' }, { status: 401 });
    }

    // Issue a new access token
    const newToken = signToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    return NextResponse.json({ accessToken: newToken });
  } catch (error) {
    console.error('Token refresh error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
