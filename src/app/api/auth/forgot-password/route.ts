import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { rateLimiters } from '@/lib/rate-limit';
import { validateBody, forgotPasswordSchema } from '@/lib/validations';
import { logAudit } from '@/lib/audit';
import crypto from 'crypto';

// In-memory reset token store (in production, use database)
const resetTokens = new Map<string, { email: string; expiresAt: Date }>();

export async function POST(request: Request) {
  try {
    // Rate limiting
    const rateLimit = rateLimiters.passwordReset(request);
    if (!rateLimit.success) {
      return NextResponse.json(
        { message: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { data, error } = validateBody(forgotPasswordSchema, body);
    if (!data || error) {
      return NextResponse.json({ message: error || 'Invalid input' }, { status: 400 });
    }

    const { email } = data;

    // Always return success to prevent email enumeration
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });

    if (user && user.isActive) {
      // Generate reset token (valid for 1 hour)
      const token = crypto.randomBytes(32).toString('hex');
      resetTokens.set(token, {
        email: user.email,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      });

      // Clean expired tokens
      for (const [key, value] of resetTokens.entries()) {
        if (value.expiresAt < new Date()) {
          resetTokens.delete(key);
        }
      }

      logAudit({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'PASSWORD_RESET_REQUEST',
        resource: 'auth',
        details: `Password reset requested for ${user.email}`,
        request,
      });

      // In production: Send email with reset link
      // For demo: Return token directly (REMOVE IN PRODUCTION!)
      console.log(`[PASSWORD RESET] Token for ${user.email}: ${token}`);
    }

    // Always return success to prevent email enumeration
    return NextResponse.json({
      message: 'If an account with this email exists, you will receive a password reset link.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// Export for use by reset-password route
export { resetTokens };
