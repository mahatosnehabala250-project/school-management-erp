import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyPassword } from '@/lib/auth';
import { createTokenPair, getUserFromRequest } from '@/lib/jwt';
import { rateLimiters } from '@/lib/rate-limit';
import { validateBody, loginSchema } from '@/lib/validations';
import { logAudit } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    // Rate limiting: 5 attempts per 15 minutes per IP
    const rateLimit = rateLimiters.login(request);
    if (!rateLimit.success) {
      return NextResponse.json(
        {
          message: `Too many login attempts. Please try again in ${rateLimit.retryAfter} minutes.`,
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimit.retryAfter),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }

    // Validate input
    const body = await request.json();
    const { data, error } = validateBody(loginSchema, body);
    if (!data || error) {
      return NextResponse.json(
        { message: error || 'Invalid input' },
        { status: 400 }
      );
    }

    const { email, password } = data;

    // Find user
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        avatar: true,
        isActive: true,
        password: true,
      },
    });

    if (!user) {
      logAudit({
        userId: 'anonymous',
        userName: 'Unknown',
        userRole: 'NONE',
        action: 'LOGIN_FAILED',
        resource: 'auth',
        details: `Failed login attempt for email: ${email.toLowerCase()}`,
        request,
      });
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { message: 'Account is deactivated. Please contact the administrator.' },
        { status: 403 }
      );
    }

    // Verify password
    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      logAudit({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'LOGIN_FAILED',
        resource: 'auth',
        details: `Failed password attempt for ${user.email}`,
        request,
      });
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Create JWT token pair
    const tokenPair = createTokenPair({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    const { password: _, ...safeUser } = user;

    // Audit log
    logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'LOGIN_SUCCESS',
      resource: 'auth',
      details: `User logged in from ${request.headers.get('user-agent')?.slice(0, 50)}`,
      request,
    });

    return NextResponse.json({
      user: safeUser,
      ...tokenPair,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
