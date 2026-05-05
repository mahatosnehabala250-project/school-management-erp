import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateBody, resetPasswordSchema } from '@/lib/validations';
import { hashPassword } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { resetTokens } from '@/app/api/auth/forgot-password/route';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { data, error } = validateBody(resetPasswordSchema, body);
    if (!data || error) {
      return NextResponse.json({ message: error || 'Invalid input' }, { status: 400 });
    }

    const { token, newPassword } = data;

    // Verify reset token
    const tokenData = resetTokens.get(token);
    if (!tokenData) {
      return NextResponse.json(
        { message: 'Invalid or expired reset token' },
        { status: 400 }
      );
    }

    if (tokenData.expiresAt < new Date()) {
      resetTokens.delete(token);
      return NextResponse.json(
        { message: 'Reset token has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    // Find user
    const user = await db.user.findUnique({
      where: { email: tokenData.email },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password
    await db.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    // Delete used token
    resetTokens.delete(token);

    logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'PASSWORD_RESET_COMPLETE',
      resource: 'auth',
      details: 'Password reset via email link',
      request,
    });

    return NextResponse.json({
      message: 'Password has been reset successfully. You can now log in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
