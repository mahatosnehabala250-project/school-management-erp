import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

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

export async function GET(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const db = new PrismaClient();
    try {
      // Force fresh client for all models including Message
      void db.$connect();
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const tomorrowStart = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const thirtyDaysLater = new Date(now);
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

      const counts = {
        homework: 0,
        notices: 0,
        leaves: 0,
        fees: 0,
        events: 0,
        attendance: 0,
        messages: 0,
      };

      // ── Homework count ──────────────────────────────────────────
      if (auth.role === 'TEACHER') {
        const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
        if (teacher) {
          const classIds = (
            await db.teacherClassAssignment.findMany({
              where: { teacherId: teacher.id },
              select: { classId: true },
            })
          ).map((ca) => ca.classId);

          if (classIds.length > 0) {
            counts.homework = await db.homework.count({
              where: { classId: { in: classIds }, dueDate: { gte: now }, isActive: true },
            });
          }
        }
      } else if (auth.role === 'STUDENT') {
        const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
        if (student) {
          counts.homework = await db.homework.count({
            where: { classId: student.classId, dueDate: { gte: now }, isActive: true },
          });
        }
      } else if (auth.role === 'PARENT') {
        const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
        if (parent) {
          const children = await db.studentProfile.findMany({
            where: { parentId: parent.id, isActive: true },
            select: { classId: true },
          });
          const classIds = [...new Set(children.map((c) => c.classId))];
          if (classIds.length > 0) {
            counts.homework = await db.homework.count({
              where: { classId: { in: classIds }, dueDate: { gte: now }, isActive: true },
            });
          }
        }
      } else if (auth.role === 'ADMIN') {
        counts.homework = await db.homework.count({
          where: { dueDate: { gte: now }, isActive: true },
        });
      }

      // ── Notices count (last 7 days, role-filtered) ──────────────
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
      counts.notices = await db.notice.count({ where: noticeWhere });

      // ── Leaves count ────────────────────────────────────────────
      if (auth.role === 'ADMIN' || auth.role === 'TEACHER') {
        counts.leaves = await db.leaveRequest.count({ where: { status: 'PENDING' } });
      } else if (auth.role === 'STUDENT') {
        const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
        if (student) {
          counts.leaves = await db.leaveRequest.count({
            where: { studentId: student.id, status: 'PENDING' },
          });
        }
      } else if (auth.role === 'PARENT') {
        const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
        if (parent) {
          const children = await db.studentProfile.findMany({
            where: { parentId: parent.id, isActive: true },
            select: { id: true },
          });
          const childIds = children.map((c) => c.id);
          if (childIds.length > 0) {
            counts.leaves = await db.leaveRequest.count({
              where: { studentId: { in: childIds }, status: 'PENDING' },
            });
          }
        }
      }

      // ── Fees count (overdue / unpaid past due) ──────────────────
      if (auth.role === 'ADMIN') {
        counts.fees = await db.feePayment.count({
          where: { status: 'UNPAID', dueDate: { lte: now } },
        });
      } else if (auth.role === 'PARENT') {
        const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
        if (parent) {
          const children = await db.studentProfile.findMany({
            where: { parentId: parent.id, isActive: true },
            select: { id: true },
          });
          const childIds = children.map((c) => c.id);
          if (childIds.length > 0) {
            counts.fees = await db.feePayment.count({
              where: { studentId: { in: childIds }, status: 'UNPAID', dueDate: { lte: now } },
            });
          }
        }
      } else if (auth.role === 'STUDENT') {
        const student = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
        if (student) {
          counts.fees = await db.feePayment.count({
            where: { studentId: student.id, status: 'UNPAID', dueDate: { lte: now } },
          });
        }
      }

      // ── Events count (upcoming 30 days) ─────────────────────────
      counts.events = await db.calendarEvent.count({
        where: { startDate: { gte: now, lte: thirtyDaysLater } },
      });

      // ── Attendance count ────────────────────────────────────────
      if (auth.role === 'TEACHER') {
        const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
        if (teacher) {
          const assignments = await db.teacherClassAssignment.findMany({
            where: { teacherId: teacher.id },
            include: {
              class: {
                include: { students: { where: { isActive: true }, select: { id: true } } },
              },
            },
          });

          let unmarkedCount = 0;
          for (const assignment of assignments) {
            if (assignment.class.students.length === 0) continue;
            const hasAttendance = await db.attendance.findFirst({
              where: {
                studentId: { in: assignment.class.students.map((s) => s.id) },
                date: { gte: todayStart, lt: tomorrowStart },
              },
            });
            if (!hasAttendance) unmarkedCount++;
          }
          counts.attendance = unmarkedCount;
        }
      } else if (auth.role === 'ADMIN') {
        const allClasses = await db.class.findMany({
          where: { isActive: true },
          include: { students: { where: { isActive: true }, select: { id: true } } },
        });

        let unmarkedCount = 0;
        for (const cls of allClasses) {
          if (cls.students.length === 0) continue;
          const hasAttendance = await db.attendance.findFirst({
            where: {
              studentId: { in: cls.students.map((s) => s.id) },
              date: { gte: todayStart, lt: tomorrowStart },
            },
          });
          if (!hasAttendance) unmarkedCount++;
        }
        counts.attendance = unmarkedCount;
      } else if (auth.role === 'PARENT') {
        const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
        if (parent) {
          const children = await db.studentProfile.findMany({
            where: { parentId: parent.id, isActive: true },
            select: { id: true },
          });
          const childIds = children.map((c) => c.id);
          if (childIds.length > 0) {
            counts.attendance = await db.attendance.count({
              where: {
                studentId: { in: childIds },
                date: { gte: todayStart, lt: tomorrowStart },
                status: { in: ['ABSENT', 'LATE'] },
              },
            });
          }
        }
      }

      // ── Messages count (unread received + broadcasts) ────────────
      try {
        const [msgResult] = await db.$queryRaw<Array<{ count: bigint }>>`
          SELECT COUNT(*) as count FROM Message
          WHERE (receiverId = ${auth.userId} OR isBroadcast = 1)
            AND senderId != ${auth.userId}
            AND status = 'SENT'
        `;
        counts.messages = Number(msgResult?.count ?? 0);
      } catch {
        counts.messages = 0;
      }

      return NextResponse.json(counts);
    } finally {
      await db.$disconnect();
    }
  } catch (error) {
    console.error('Badge counts error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
