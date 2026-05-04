import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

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

    const user = await db.user.findUnique({ where: { id: auth.userId } });
    if (!user) return NextResponse.json({ message: 'User not found' }, { status: 401 });

    if (user.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Access denied. Admin only.' }, { status: 403 });
    }

    // ── 1. Student Demographics ──
    const allStudents = await db.studentProfile.findMany({
      where: { isActive: true },
      include: { class: true, user: { select: { name: true } } },
    });

    const genderDistribution = {
      MALE: allStudents.filter(s => s.gender === 'MALE').length,
      FEMALE: allStudents.filter(s => s.gender === 'FEMALE').length,
      OTHER: allStudents.filter(s => s.gender === 'OTHER').length,
    };

    // Class-wise enrollment
    const classGroups: Record<string, { name: string; count: number }> = {};
    for (const s of allStudents) {
      const key = s.class.id;
      const label = `${s.class.name} - ${s.class.section}`;
      if (!classGroups[key]) classGroups[key] = { name: label, count: 0 };
      classGroups[key].count++;
    }
    const classEnrollment = Object.values(classGroups).sort((a, b) => b.count - a.count);

    // ── 2. Attendance Trends (last 30 days) ──
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const recentAttendance = await db.attendance.findMany({
      where: { date: { gte: thirtyDaysAgo } },
      select: { date: true, status: true, studentId: true },
    });

    // Group by date
    const attendanceByDate: Record<string, { present: number; total: number }> = {};
    for (const a of recentAttendance) {
      const dayKey = a.date.toISOString().split('T')[0];
      if (!attendanceByDate[dayKey]) attendanceByDate[dayKey] = { present: 0, total: 0 };
      attendanceByDate[dayKey].total++;
      if (a.status === 'PRESENT' || a.status === 'LATE') attendanceByDate[dayKey].present++;
    }

    const dailyAttendance = Object.entries(attendanceByDate)
      .map(([date, data]) => ({
        date,
        rate: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const monthlyAvg = dailyAttendance.length > 0
      ? Math.round(dailyAttendance.reduce((sum, d) => sum + d.rate, 0) / dailyAttendance.length)
      : 0;

    // ── 3. Academic Performance ──
    const allMarks = await db.mark.findMany({
      include: { exam: { include: { subject: true } } },
    });

    // Subject-wise average
    const subjectMarks: Record<string, { total: number; count: number; maxTotal: number; maxCount: number }> = {};
    for (const m of allMarks) {
      const subj = m.exam.subject.name;
      if (!subjectMarks[subj]) subjectMarks[subj] = { total: 0, count: 0, maxTotal: 0, maxCount: 0 };
      subjectMarks[subj].total += m.marksObtained;
      subjectMarks[subj].count++;
      subjectMarks[subj].maxTotal += m.exam.maxMarks;
      subjectMarks[subj].maxCount++;
    }

    const subjectPerformance = Object.entries(subjectMarks).map(([subject, data]) => ({
      subject,
      averageMarks: Math.round(data.total / data.count),
      averagePercent: Math.round((data.total / data.maxTotal) * 100),
    })).sort((a, b) => b.averagePercent - a.averagePercent);

    // Grade distribution
    const gradeDistribution = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    for (const m of allMarks) {
      const pct = Math.round((m.marksObtained / m.exam.maxMarks) * 100);
      if (pct >= 90) gradeDistribution.A++;
      else if (pct >= 75) gradeDistribution.B++;
      else if (pct >= 60) gradeDistribution.C++;
      else if (pct >= 40) gradeDistribution.D++;
      else gradeDistribution.F++;
    }

    // ── 4. Fee Collection ──
    const allPayments = await db.feePayment.findMany();
    const totalCollected = allPayments
      .filter(p => p.status === 'PAID')
      .reduce((sum, p) => sum + p.amount, 0);
    const totalDue = allPayments
      .filter(p => p.status !== 'PAID')
      .reduce((sum, p) => sum + p.amount, 0);
    const totalFees = totalCollected + totalDue;
    const overdueCount = allPayments.filter(p => {
      if (p.status === 'PAID') return false;
      return new Date(p.dueDate) < new Date();
    }).length;

    // Monthly collection for last 6 months
    const monthlyCollection: Array<{ month: string; amount: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date();
      start.setDate(1);
      start.setMonth(start.getMonth() - i);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      const monthLabel = start.toLocaleDateString('en-IN', { month: 'short' });
      const collected = allPayments
        .filter(p => p.status === 'PAID' && p.paidDate && new Date(p.paidDate) >= start && new Date(p.paidDate) < end)
        .reduce((sum, p) => sum + p.amount, 0);
      monthlyCollection.push({ month: monthLabel, amount: Math.round(collected) });
    }

    // ── 5. Library Stats ──
    const totalBooks = await db.book.count({ where: { isActive: true } });
    const availableBooks = await db.book.aggregate({
      where: { isActive: true },
      _sum: { availableCopies: true },
    });
    const issuedCount = await db.bookIssue.count({ where: { status: 'ISSUED' } });
    const overdueBooks = await db.bookIssue.count({ where: { status: 'OVERDUE' } });
    const finesCollected = await db.bookIssue.aggregate({
      where: { status: 'RETURNED', fine: { gt: 0 } },
      _sum: { fine: true },
    });

    const libraryStats = {
      totalBooks,
      availableCopies: availableBooks._sum.availableCopies || 0,
      issuedBooks: issuedCount,
      overdueBooks,
      finesCollected: finesCollected._sum.fine || 0,
    };

    // ── 6. Transport Stats ──
    const totalRoutes = await db.transportRoute.count({ where: { isActive: true } });
    const transportAssignments = await db.transportAssignment.findMany({
      where: { status: 'ACTIVE' },
      include: { route: true },
    });
    const studentsUsingTransport = transportAssignments.length;
    const totalCapacity = await db.transportRoute.aggregate({
      where: { isActive: true },
      _sum: { capacity: true },
    });
    const capacityUtilization = totalCapacity._sum.capacity > 0
      ? Math.round((studentsUsingTransport / totalCapacity._sum.capacity) * 100)
      : 0;

    const transportStats = {
      totalRoutes,
      studentsUsingTransport,
      totalCapacity: totalCapacity._sum.capacity || 0,
      capacityUtilization,
    };

    // ── 7. Top Performers ──
    const studentAverages: Record<string, { name: string; class: string; totalMarks: number; totalMax: number; examCount: number }> = {};
    for (const m of allMarks) {
      if (!studentAverages[m.studentId]) {
        const student = allStudents.find(s => s.id === m.studentId);
        studentAverages[m.studentId] = {
          name: student?.user.name || 'Unknown',
          class: student ? `${student.class.name} - ${student.class.section}` : '',
          totalMarks: 0,
          totalMax: 0,
          examCount: 0,
        };
      }
      studentAverages[m.studentId].totalMarks += m.marksObtained;
      studentAverages[m.studentId].totalMax += m.exam.maxMarks;
      studentAverages[m.studentId].examCount++;
    }

    const topPerformers = Object.values(studentAverages)
      .filter(s => s.examCount > 0)
      .map(s => ({
        name: s.name,
        class: s.class,
        averageMarks: Math.round((s.totalMarks / s.totalMax) * 100),
        averagePercent: Math.round((s.totalMarks / s.totalMax) * 100),
        grade: (() => {
          const p = Math.round((s.totalMarks / s.totalMax) * 100);
          if (p >= 90) return 'A';
          if (p >= 75) return 'B';
          if (p >= 60) return 'C';
          if (p >= 40) return 'D';
          return 'F';
        })(),
      }))
      .sort((a, b) => b.averagePercent - a.averagePercent)
      .slice(0, 5);

    return NextResponse.json({
      studentDemographics: {
        totalStudents: allStudents.length,
        genderDistribution,
        classEnrollment,
      },
      attendanceTrends: {
        dailyAttendance,
        monthlyAverage: monthlyAvg,
      },
      academicPerformance: {
        subjectPerformance,
        gradeDistribution,
      },
      feeCollection: {
        totalCollected: Math.round(totalCollected),
        totalDue: Math.round(totalDue),
        totalFees: Math.round(totalFees),
        collectionRate: totalFees > 0 ? Math.round((totalCollected / totalFees) * 100) : 0,
        monthlyCollection,
        overdueCount,
      },
      libraryStats,
      transportStats,
      topPerformers,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  } finally {
    await db.$disconnect();
  }
}
