import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/jwt';
import { verifyPassword, hashPassword } from '@/lib/auth';
import { validateBody, changePasswordSchema } from '@/lib/validations';
import { logAudit } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    // Verify authentication
    const payload = getUserFromRequest(request);
    if (!payload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Validate input
    const body = await request.json();
    const { data, error } = validateBody(changePasswordSchema, body);
    if (!data || error) {
      return NextResponse.json({ message: error || 'Invalid input' }, { status: 400 });
    }

    const { currentPassword, newPassword } = data;

    // Get user with password
    const user = await db.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true, role: true, password: true },
    });

    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    // Verify current password
    const isValid = await verifyPassword(currentPassword, user.password);
    if (!isValid) {
      return NextResponse.json(
        { message: 'Current password is incorrect' },
        { status: 401 }
      );
    }

    // Check new password is different
    const isSamePassword = await verifyPassword(newPassword, user.password);
    if (isSamePassword) {
      return NextResponse.json(
        { message: 'New password must be different from current password' },
        { status: 400 }
      );
    }

    // Hash and update password
    const hashedPassword = await hashPassword(newPassword);
    await db.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'PASSWORD_CHANGE',
      resource: 'auth',
      details: 'Password changed by user',
      request,
    });

    return NextResponse.json({
      message: 'Password changed successfully. Please log in again with your new password.',
    });
  } catch (error) {
    console.error('Change password error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
