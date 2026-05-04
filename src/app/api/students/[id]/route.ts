import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

function getUserFromRequest(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const decoded = Buffer.from(authHeader.split(' ')[1], 'base64').toString('utf-8');
    const [userId, role] = decoded.split(':');
    return { userId, role };
  } catch { return null; }
}

function getGrade(marksObtained: number, maxMarks: number): string {
  const pct = maxMarks > 0 ? (marksObtained / maxMarks) * 100 : 0;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const { id } = await params;

    const student = await db.studentProfile.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true, phone: true, role: true } },
        class: true,
        parent: {
          include: { user: { select: { name: true, phone: true, email: true } } },
        },
      },
    });

    if (!student) return NextResponse.json({ message: 'Student not found' }, { status: 404 });

    // Security checks
    if (auth.role === 'PARENT') {
      const parent = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (parent && student.parentId !== parent.id) {
        return NextResponse.json({ message: 'Access denied' }, { status: 403 });
      }
    }
    if (auth.role === 'STUDENT' && student.userId !== auth.userId) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }
    if (auth.role === 'TEACHER') {
      const teacher = await db.teacherProfile.findUnique({ where: { userId: auth.userId } });
      if (teacher) {
        const assignment = await db.teacherClassAssignment.findFirst({
          where: { teacherId: teacher.id, classId: student.classId },
        });
        if (!assignment) return NextResponse.json({ message: 'Access denied' }, { status: 403 });
      }
    }

    // Attendance summary — use "percent" not "percentage"
    const totalAttendance = await db.attendance.count({ where: { studentId: id } });
    const presentCount = await db.attendance.count({ where: { studentId: id, status: 'PRESENT' } });
    const absentCount = await db.attendance.count({ where: { studentId: id, status: 'ABSENT' } });
    const lateCount = await db.attendance.count({ where: { studentId: id, status: 'LATE' } });

    // Recent marks — flatten nested exam->subject into flat objects
    const marks = await db.mark.findMany({
      where: { studentId: id },
      include: { exam: { include: { subject: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const recentMarks = marks.map((m) => ({
      examName: m.exam.name,
      subject: m.exam.subject.name,
      marksObtained: m.marksObtained,
      maxMarks: m.exam.maxMarks,
      grade: getGrade(m.marksObtained, m.exam.maxMarks),
      date: m.exam.date.toISOString(),
    }));

    // Fee payments — aggregate into feeStatus
    const feePayments = await db.feePayment.findMany({
      where: { studentId: id },
      orderBy: { dueDate: 'desc' },
      take: 50,
    });

    const totalFees = feePayments.reduce((sum, f) => sum + f.amount, 0);
    const paidFees = feePayments
      .filter((f) => f.status === 'PAID')
      .reduce((sum, f) => sum + f.amount, 0);
    const unpaidFees = totalFees - paidFees;

    const feeStatus = {
      total: Math.round(totalFees * 100) / 100,
      paid: Math.round(paidFees * 100) / 100,
      unpaid: Math.round(unpaidFees * 100) / 100,
      status: unpaidFees <= 0 ? 'PAID' as const : paidFees > 0 ? 'PARTIAL' as const : 'UNPAID' as const,
    };

    // Return flat StudentDetail object
    return NextResponse.json({
      id: student.id,
      name: student.user.name,
      email: student.user.email,
      phone: student.user.phone || '',
      admissionNo: student.admissionNo,
      rollNumber: student.rollNumber,
      dateOfBirth: student.dateOfBirth.toISOString(),
      gender: student.gender,
      bloodGroup: student.bloodGroup || '',
      address: student.address || '',
      className: `${student.class.name} - ${student.class.section}`,
      classId: student.classId,
      admissionDate: student.admissionDate.toISOString(),
      parentName: student.parent?.user?.name || '',
      parentPhone: student.parent?.user?.phone || '',
      parentEmail: student.parent?.user?.email || '',
      attendance: {
        total: totalAttendance,
        present: presentCount,
        absent: absentCount,
        late: lateCount,
        percent: totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0,
      },
      recentMarks,
      feeStatus,
    });
  } catch (error) {
    console.error('Student detail error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
