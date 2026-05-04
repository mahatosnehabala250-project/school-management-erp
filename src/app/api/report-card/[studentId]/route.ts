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

function getGrade(percent: number): string {
  if (percent >= 90) return 'A+';
  if (percent >= 80) return 'A';
  if (percent >= 70) return 'B+';
  if (percent >= 60) return 'B';
  if (percent >= 50) return 'C';
  if (percent >= 40) return 'D';
  return 'F';
}

function getRemarks(grade: string): string {
  switch (grade) {
    case 'A+': return 'Outstanding';
    case 'A': return 'Excellent';
    case 'B+': return 'Very Good';
    case 'B': return 'Good';
    case 'C': return 'Average';
    case 'D': return 'Below Average';
    case 'F': return 'Needs Improvement';
    default: return '';
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ studentId: string }> }
) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const { studentId } = await params;
    const url = new URL(request.url);
    const examId = url.searchParams.get('examId');

    // Fetch student profile
    const student = await db.studentProfile.findUnique({
      where: { id: studentId },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        class: { select: { name: true, section: true, grade: true } },
        parent: {
          select: {
            user: { select: { name: true, phone: true } },
          },
        },
      },
    });

    if (!student) {
      return NextResponse.json({ message: 'Student not found' }, { status: 404 });
    }

    // Auth check: student can see own, parent can see children's, admin/teacher can see all
    if (auth.role === 'STUDENT') {
      const myProfile = await db.studentProfile.findUnique({ where: { userId: auth.userId } });
      if (!myProfile || myProfile.id !== studentId) {
        return NextResponse.json({ message: 'Access denied' }, { status: 403 });
      }
    } else if (auth.role === 'PARENT') {
      const parentProfile = await db.parentProfile.findUnique({ where: { userId: auth.userId } });
      if (!parentProfile) {
        return NextResponse.json({ message: 'Access denied' }, { status: 403 });
      }
      const children = await db.studentProfile.findMany({
        where: { parentId: parentProfile.id },
        select: { id: true },
      });
      if (!children.some(c => c.id === studentId)) {
        return NextResponse.json({ message: 'Access denied' }, { status: 403 });
      }
    }

    // Fetch all exams for this student's class
    const exams = await db.exam.findMany({
      where: { classId: student.classId },
      include: {
        subject: true,
        marks: {
          where: { studentId },
        },
      },
      orderBy: { date: 'desc' },
    });

    // Determine which exam to use
    let targetExams = exams;
    if (examId) {
      const specificExam = exams.find(e => e.id === examId);
      if (specificExam) {
        targetExams = [specificExam];
      }
    }

    // Group by exam name (examName = unique exam session)
    const examGroups: Record<string, typeof targetExams> = {};
    for (const exam of targetExams) {
      const key = exam.name;
      if (!examGroups[key]) examGroups[key] = [];
      examGroups[key].push(exam);
    }

    // Use the first group (or the most recent)
    const groupKeys = Object.keys(examGroups);
    const selectedGroupName = groupKeys[0] || 'No Exam';
    const selectedExams = examGroups[selectedGroupName] || [];

    // Build subject marks
    const subjects = selectedExams.map(exam => {
      const mark = exam.marks[0];
      const marksObtained = mark ? mark.marksObtained : 0;
      const percent = exam.maxMarks > 0 ? (marksObtained / exam.maxMarks) * 100 : 0;
      const grade = getGrade(percent);

      return {
        name: exam.subject.name,
        code: exam.subject.code,
        marksObtained,
        maxMarks: exam.maxMarks,
        grade,
        remarks: mark?.remarks || getRemarks(grade),
      };
    });

    // Calculate totals
    const totalMarks = subjects.reduce((sum, s) => sum + s.marksObtained, 0);
    const totalMaxMarks = subjects.reduce((sum, s) => sum + s.maxMarks, 0);
    const percentage = totalMaxMarks > 0 ? Math.round((totalMarks / totalMaxMarks) * 100 * 10) / 10 : 0;
    const overallGrade = getGrade(percentage);

    // Fetch attendance summary for the academic year
    const currentDate = new Date();
    const academicStart = new Date(currentDate.getFullYear(), 3, 1); // April 1
    const attendanceRecords = await db.attendance.findMany({
      where: {
        studentId,
        date: {
          gte: academicStart,
          lte: currentDate,
        },
      },
    });

    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(a => a.status === 'PRESENT' || a.status === 'LATE').length;
    const attendancePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100 * 10) / 10 : 0;

    // Determine academic year
    const academicYearStart = currentDate.getMonth() >= 3
      ? `${currentDate.getFullYear()}-${currentDate.getFullYear() + 1}`
      : `${currentDate.getFullYear() - 1}-${currentDate.getFullYear()}`;

    await db.$disconnect();

    return NextResponse.json({
      student: {
        name: student.user.name,
        email: student.user.email,
        phone: student.user.phone,
        rollNumber: student.rollNumber,
        admissionNo: student.admissionNo,
        dateOfBirth: student.dateOfBirth,
        gender: student.gender,
        bloodGroup: student.bloodGroup,
      },
      class: {
        name: student.class.name,
        section: student.class.section,
        grade: student.class.grade,
      },
      parent: student.parent
        ? {
            name: student.parent.user.name,
            phone: student.parent.user.phone,
          }
        : null,
      examName: selectedGroupName,
      subjects,
      totalMarks,
      percentage,
      grade: overallGrade,
      attendancePercentage,
      attendanceTotal: totalDays,
      attendancePresent: presentDays,
      academicYear: academicYearStart,
      schoolName: 'Vidya Mandir School',
      schoolAddress: '123 Education Lane, Knowledge City',
      schoolPhone: '+91-98765-43210',
    });
  } catch (error) {
    console.error('Report card error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
