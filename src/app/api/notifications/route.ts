import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

function getUserFromRequest(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId, role] = decoded.split(':');
    return { userId, role };
  } catch {
    return null;
  }
}

export interface NotificationItem {
  id: string;
  type: 'notice' | 'event' | 'leave' | 'fee' | 'homework';
  icon: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action: string; // navigation target
}

export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const user = await db.user.findUnique({ where: { id: auth.userId } });
    if (!user) return NextResponse.json({ message: 'User not found' }, { status: 401 });

    const notifications: NotificationItem[] = [];
    const now = new Date();

    // 1. Recent notices (last 7 days)
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    let noticeWhere: Record<string, unknown> = {
      isPublished: true,
      createdAt: { gte: sevenDaysAgo },
    };

    if (auth.role === 'TEACHER') {
      noticeWhere.targetAudience = { in: ['ALL', 'TEACHERS'] };
    } else if (auth.role === 'PARENT') {
      noticeWhere.targetAudience = { in: ['ALL', 'PARENTS'] };
    } else if (auth.role === 'STUDENT') {
      noticeWhere.targetAudience = { in: ['ALL', 'STUDENTS'] };
    }

    const recentNotices = await db.notice.findMany({
      where: noticeWhere,
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    const priorityIcons: Record<string, string> = {
      URGENT: 'alert-circle',
      HIGH: 'alert-triangle',
      MEDIUM: 'info',
      LOW: 'bell',
    };

    for (const notice of recentNotices) {
      notifications.push({
        id: `notice-${notice.id}`,
        type: 'notice',
        icon: priorityIcons[notice.priority] || 'bell',
        title: notice.title,
        message: notice.content.length > 80 ? notice.content.substring(0, 80) + '...' : notice.content,
        timestamp: notice.createdAt.toISOString(),
        read: false,
        action: 'notices',
      });
    }

    // 2. Upcoming calendar events (next 30 days)
    const thirtyDaysLater = new Date(now);
    thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

    const upcomingEvents = await db.calendarEvent.findMany({
      where: {
        startDate: { gte: now, lte: thirtyDaysLater },
      },
      orderBy: { startDate: 'asc' },
      take: 5,
    });

    const eventIcons: Record<string, string> = {
      HOLIDAY: 'party-popper',
      EXAM: 'file-text',
      EVENT: 'calendar',
      MEETING: 'users',
      OTHER: 'calendar',
    };

    for (const event of upcomingEvents) {
      notifications.push({
        id: `event-${event.id}`,
        type: 'event',
        icon: eventIcons[event.eventType] || 'calendar',
        title: event.title,
        message: event.description || `${event.eventType} event`,
        timestamp: event.startDate.toISOString(),
        read: false,
        action: 'calendar',
      });
    }

    // 3. Pending leave requests (for ADMIN and TEACHER)
    if (auth.role === 'ADMIN' || auth.role === 'TEACHER') {
      const pendingLeaves = await db.leaveRequest.findMany({
        where: { status: 'PENDING' },
        include: {
          student: {
            include: {
              user: { select: { name: true } },
              class: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      });

      for (const leave of pendingLeaves) {
        const studentName = leave.student.user.name;
        const className = `${leave.student.class.name}-${leave.student.class.section}`;
        notifications.push({
          id: `leave-${leave.id}`,
          type: 'leave',
          icon: 'calendar-off',
          title: `Leave Request from ${studentName}`,
          message: `${className} • ${leave.reason.substring(0, 60)}${leave.reason.length > 60 ? '...' : ''}`,
          timestamp: leave.createdAt.toISOString(),
          read: false,
          action: 'leaves',
        });
      }
    }

    // 4. Fee reminders (overdue/unpaid fees for PARENT and STUDENT)
    if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent) {
        const children = await db.studentProfile.findMany({
          where: { parentId: parent.id, isActive: true },
          select: { id: true },
        });
        const childIds = children.map(c => c.id);

        const overdueFees = await db.feePayment.findMany({
          where: {
            studentId: { in: childIds },
            status: 'UNPAID',
            dueDate: { lte: now },
          },
          include: {
            student: { include: { user: { select: { name: true } } } },
            feeStructure: true,
          },
          orderBy: { dueDate: 'asc' },
          take: 5,
        });

        for (const fee of overdueFees) {
          notifications.push({
            id: `fee-${fee.id}`,
            type: 'fee',
            icon: 'indian-rupee',
            title: `Overdue: ${fee.feeStructure.name}`,
            message: `${fee.student.user.name} • ₹${fee.amount.toLocaleString()} due`,
            timestamp: fee.dueDate.toISOString(),
            read: false,
            action: 'fees',
          });
        }
      }
    }

    if (auth.role === 'STUDENT') {
      const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (student) {
        const overdueFees = await db.feePayment.findMany({
          where: {
            studentId: student.id,
            status: 'UNPAID',
            dueDate: { lte: now },
          },
          include: { feeStructure: true },
          orderBy: { dueDate: 'asc' },
          take: 5,
        });

        for (const fee of overdueFees) {
          notifications.push({
            id: `fee-${fee.id}`,
            type: 'fee',
            icon: 'indian-rupee',
            title: `Fee Due: ${fee.feeStructure.name}`,
            message: `₹${fee.amount.toLocaleString()} was due on ${fee.dueDate.toLocaleDateString()}`,
            timestamp: fee.dueDate.toISOString(),
            read: false,
            action: 'fees',
          });
        }
      }
    }

    // 5. Homework due soon (next 7 days) for STUDENT and PARENT
    if (auth.role === 'STUDENT') {
      const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (student) {
        const upcomingHomework = await db.homework.findMany({
          where: {
            classId: student.classId,
            dueDate: { gte: now, lte: sevenDaysAgo * -1 ? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) : now },
            isActive: true,
          },
          include: { subject: true },
          orderBy: { dueDate: 'asc' },
          take: 5,
        });

        for (const hw of upcomingHomework) {
          notifications.push({
            id: `homework-${hw.id}`,
            type: 'homework',
            icon: 'book-open',
            title: `${hw.subject.name}: ${hw.title}`,
            message: `Due: ${hw.dueDate.toLocaleDateString()}`,
            timestamp: hw.createdAt.toISOString(),
            read: false,
            action: 'homework',
          });
        }
      }
    }

    if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent) {
        const children = await db.studentProfile.findMany({
          where: { parentId: parent.id, isActive: true },
          select: { id: true, classId: true },
        });
        const classIds = [...new Set(children.map(c => c.classId))];
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        const upcomingHomework = await db.homework.findMany({
          where: {
            classId: { in: classIds },
            dueDate: { gte: now, lte: nextWeek },
            isActive: true,
          },
          include: { subject: true },
          orderBy: { dueDate: 'asc' },
          take: 5,
        });

        for (const hw of upcomingHomework) {
          notifications.push({
            id: `homework-${hw.id}`,
            type: 'homework',
            icon: 'book-open',
            title: `${hw.subject.name}: ${hw.title}`,
            message: `Due: ${hw.dueDate.toLocaleDateString()}`,
            timestamp: hw.createdAt.toISOString(),
            read: false,
            action: 'homework',
          });
        }
      }
    }

    // Sort by timestamp (most recent first) and limit to 20
    notifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    const limited = notifications.slice(0, 20);

    return NextResponse.json({
      notifications: limited,
      unreadCount: limited.length,
    });
  } catch (error) {
    console.error('Notifications error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
