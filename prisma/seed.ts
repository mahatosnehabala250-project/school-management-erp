import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

async function seed() {
  console.log('🌱 Seeding database...');

  // Clear existing data (order matters: child tables first, then parent tables)
  const tables = ['bookIssue', 'transportAssignment', 'leaveRequest', 'calendarEvent', 'attendance', 'mark', 'exam', 'feePayment', 'feeStructure', 'notice', 'classSubject', 'teacherClassAssignment', 'homework', 'timetableSlot', 'studentProfile', 'parentProfile', 'teacherProfile', 'user', 'book', 'transportRoute', 'subject', 'class', 'message', 'schoolEvent', 'notificationTemplate'];
  for (const t of tables) {
    try { await (db as any)[t].deleteMany(); } catch {}
  }

  // ─── Classes ──────────────────────────────────────────────
  const classes = await Promise.all([
    db.class.create({ data: { name: 'Class 8', section: 'A', grade: 8, room: 'Room 101' } }),
    db.class.create({ data: { name: 'Class 9', section: 'A', grade: 9, room: 'Room 201' } }),
    db.class.create({ data: { name: 'Class 10', section: 'A', grade: 10, room: 'Room 301' } }),
  ]);

  // ─── Subjects ─────────────────────────────────────────────
  const subjectData = [
    { name: 'Mathematics', code: 'MATH' },
    { name: 'Science', code: 'SCI' },
    { name: 'English', code: 'ENG' },
    { name: 'Hindi', code: 'HIN' },
    { name: 'Social Studies', code: 'SST' },
  ];
  const subjects = await Promise.all(subjectData.map(s => db.subject.create({ data: s })));

  // Assign subjects to classes
  for (const cls of classes) {
    for (const sub of subjects) {
      await db.classSubject.create({ data: { classId: cls.id, subjectId: sub.id } });
    }
  }

  // ─── Users ────────────────────────────────────────────────
  const adminPass = await hashPassword('admin123');
  const admin = await db.user.create({
    data: { email: 'admin@school.com', password: adminPass, name: 'Dr. Rajesh Kumar', phone: '+91 98765 43210', role: 'ADMIN' },
  });

  // Teachers
  const t1Pass = await hashPassword('teacher123');
  const t1User = await db.user.create({
    data: { email: 'priya@school.com', password: t1Pass, name: 'Priya Sharma', phone: '+91 98765 43211', role: 'TEACHER' },
  });
  const t1 = await db.teacherProfile.create({
    data: { userId: t1User.id, employeeId: 'TCH001', qualification: 'M.Sc Mathematics, B.Ed', specialization: 'Mathematics' },
  });

  const t2Pass = await hashPassword('teacher123');
  const t2User = await db.user.create({
    data: { email: 'amit@school.com', password: t2Pass, name: 'Amit Verma', phone: '+91 98765 43212', role: 'TEACHER' },
  });
  const t2 = await db.teacherProfile.create({
    data: { userId: t2User.id, employeeId: 'TCH002', qualification: 'M.A English, B.Ed', specialization: 'English' },
  });

  await Promise.all([
    db.teacherClassAssignment.create({ data: { teacherId: t1.id, classId: classes[0].id, isClassTeacher: true } }),
    db.teacherClassAssignment.create({ data: { teacherId: t1.id, classId: classes[2].id } }),
    db.teacherClassAssignment.create({ data: { teacherId: t2.id, classId: classes[1].id, isClassTeacher: true } }),
    db.teacherClassAssignment.create({ data: { teacherId: t2.id, classId: classes[0].id } }),
  ]);

  // Parents
  const parentData = [
    { email: 'suresh@mail.com', name: 'Suresh Patel', phone: '+91 87654 32100', occupation: 'Business Owner', address: '45 MG Road' },
    { email: 'meena@mail.com', name: 'Meena Devi', phone: '+91 87654 32101', occupation: 'Teacher', address: '78 Lake View' },
    { email: 'vikram@mail.com', name: 'Vikram Singh', phone: '+91 87654 32102', occupation: 'Engineer', address: '12 Park Street' },
    { email: 'anita@mail.com', name: 'Anita Joshi', phone: '+91 87654 32103', occupation: 'Doctor', address: '90 Hill Road' },
  ];
  const pPass = await hashPassword('parent123');
  const parentUsers: { user: any; profile: any }[] = [];
  const parents = await Promise.all(
    parentData.map(async p => {
      const u = await db.user.create({ data: { email: p.email, name: p.name, phone: p.phone, password: pPass, role: 'PARENT' } });
      const profile = await db.parentProfile.create({ data: { userId: u.id, occupation: p.occupation, address: p.address } });
      parentUsers.push({ user: u, profile });
      return profile;
    })
  );

  // Students
  const studentInfo = [
    { name: 'Aarav Patel', adm: 'ADM001', roll: '1', gender: 'MALE', dob: '2010-05-15', cls: 0, par: 0 },
    { name: 'Priya Patel', adm: 'ADM002', roll: '2', gender: 'FEMALE', dob: '2010-08-22', cls: 0, par: 0 },
    { name: 'Rohit Kumar', adm: 'ADM003', roll: '1', gender: 'MALE', dob: '2009-03-10', cls: 1, par: 1 },
    { name: 'Sneha Kumari', adm: 'ADM004', roll: '2', gender: 'FEMALE', dob: '2009-11-05', cls: 1, par: 1 },
    { name: 'Arjun Singh', adm: 'ADM005', roll: '1', gender: 'MALE', dob: '2008-01-20', cls: 2, par: 2 },
    { name: 'Kavya Sharma', adm: 'ADM006', roll: '2', gender: 'FEMALE', dob: '2008-07-14', cls: 2, par: 2 },
    { name: 'Rahul Joshi', adm: 'ADM007', roll: '3', gender: 'MALE', dob: '2008-12-03', cls: 2, par: 3 },
    { name: 'Neha Joshi', adm: 'ADM008', roll: '4', gender: 'FEMALE', dob: '2010-04-18', cls: 0, par: 3 },
  ];

  const sPass = await hashPassword('student123');
  const students = await Promise.all(
    studentInfo.map(s =>
      db.user.create({
        data: { email: `${s.adm.toLowerCase()}@school.com`, password: sPass, name: s.name, role: 'STUDENT' },
      }).then(u =>
        db.studentProfile.create({
          data: {
            userId: u.id, admissionNo: s.adm, rollNumber: s.roll,
            dateOfBirth: new Date(s.dob), gender: s.gender,
            classId: classes[s.cls].id, parentId: parents[s.par].id,
          },
        })
      )
    )
  );

  // ─── Attendance (last 10 weekdays only) ──────────────────
  const attendanceData: { studentId: string; date: Date; status: string; markedBy: string }[] = [];
  const today = new Date();
  let dayCount = 0;
  for (let i = 0; i < 20 && dayCount < 10; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    dayCount++;
    const dateStr = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    for (const student of students) {
      const rand = Math.random();
      attendanceData.push({
        studentId: student.id,
        date: dateStr,
        status: rand > 0.15 ? 'PRESENT' : rand > 0.05 ? 'LATE' : 'ABSENT',
        markedBy: t1User.id,
      });
    }
  }
  await db.attendance.createMany({ data: attendanceData });

  // ─── Exams & Marks ────────────────────────────────────────
  for (const cls of classes) {
    const classStudents = students.filter(s => s.classId === cls.id);
    for (const examName of ['Mid-Term 2025', 'Unit Test 1']) {
      const maxM = examName.includes('Mid') ? 100 : 25;
      for (const sub of subjects) {
        const exam = await db.exam.create({
          data: { name: examName, type: examName.includes('Mid') ? 'MIDTERM' : 'UNIT_TEST', classId: cls.id, subjectId: sub.id, date: new Date('2025-01-15'), maxMarks: maxM },
        });
        const marksData = classStudents.map(student => ({
          examId: exam.id,
          studentId: student.id,
          marksObtained: Math.min(Math.floor(Math.random() * maxM * 0.5) + Math.floor(maxM * 0.4), maxM),
          remarks: 'Good',
        }));
        await db.mark.createMany({ data: marksData });
      }
    }
  }

  // ─── Fee Structures ───────────────────────────────────────
  const feeData = classes.flatMap(cls => [
    { name: 'Tuition Fee', classId: cls.id, amount: 5000, frequency: 'MONTHLY' },
    { name: 'Lab Fee', classId: cls.id, amount: 1000, frequency: 'MONTHLY' },
  ]);
  await db.feeStructure.createMany({ data: feeData });

  const feeStructures = await db.feeStructure.findMany();
  const paymentData = [];
  for (const student of students) {
    const studentFees = feeStructures.filter(f => f.classId === student.classId);
    for (const fee of studentFees) {
      const status = Math.random() > 0.3 ? 'PAID' as const : 'UNPAID' as const;
      const dueDate = new Date('2025-02-15');
      paymentData.push({
        studentId: student.id,
        feeStructureId: fee.id,
        amount: fee.amount,
        dueDate,
        paidDate: status === 'PAID' ? dueDate : null,
        status,
        paymentMethod: status === 'PAID' ? 'CASH' : null,
        receiptNo: status === 'PAID' ? `RCP${Math.floor(Math.random() * 10000)}` : null,
      });
    }
  }
  await db.feePayment.createMany({ data: paymentData });

  // ─── Notices ──────────────────────────────────────────────
  const noticeData = [
    { title: 'Welcome to New Academic Year!', content: 'We are excited to welcome all students and parents to the 2025-26 academic year. Classes begin on April 1st.', priority: 'HIGH', targetAudience: 'ALL' },
    { title: 'Parent-Teacher Meeting', content: 'The monthly PTM is scheduled for Saturday, March 15th from 10:00 AM to 1:00 PM. All parents are requested to attend.', priority: 'MEDIUM', targetAudience: 'PARENTS' },
    { title: 'Annual Sports Day', content: 'Annual Sports Day will be held on March 20th. All students must report by 8:00 AM in sports uniform.', priority: 'MEDIUM', targetAudience: 'ALL' },
    { title: 'Holiday Notice - Holi', content: 'School will remain closed on March 14th and 15th for Holi celebrations.', priority: 'HIGH', targetAudience: 'ALL' },
    { title: 'Fee Payment Reminder', content: 'Parents are reminded to pay the pending fees for February before March 10th to avoid late charges.', priority: 'URGENT', targetAudience: 'PARENTS' },
    { title: 'Science Exhibition', content: 'The annual Science Exhibition will be held on March 25th. Submit project ideas to your class teacher by March 18th.', priority: 'MEDIUM', targetAudience: 'ALL' },
  ];
  await db.notice.createMany({
    data: noticeData.map(n => ({ title: n.title, content: n.content, priority: n.priority, targetAudience: n.targetAudience, authorId: admin.id })),
  });

  // ─── Leave Requests ─────────────────────────────────────
  const leaveData = [
    { studentId: students[0].id, startDate: '2025-03-10', endDate: '2025-03-11', reason: 'Family function - attending cousin wedding', status: 'APPROVED', approvedBy: admin.id, approvedAt: '2025-03-08' },
    { studentId: students[2].id, startDate: '2025-03-15', endDate: '2025-03-16', reason: 'Medical appointment - dental checkup', status: 'APPROVED', approvedBy: t1User.id, approvedAt: '2025-03-13' },
    { studentId: students[4].id, startDate: '2025-03-20', endDate: '2025-03-22', reason: 'Going out of station for family emergency', status: 'REJECTED', approvedBy: admin.id, approvedAt: '2025-03-19' },
    { studentId: students[1].id, startDate: '2025-03-25', endDate: '2025-03-26', reason: 'Fever and cold - advised rest by doctor', status: 'PENDING' },
    { studentId: students[6].id, startDate: '2025-03-28', endDate: '2025-03-29', reason: 'Attending sibling graduation ceremony', status: 'PENDING' },
  ];
  await db.leaveRequest.createMany({
    data: leaveData.map(l => ({
      studentId: l.studentId,
      startDate: new Date(l.startDate),
      endDate: new Date(l.endDate),
      reason: l.reason,
      status: l.status,
      ...(l.approvedBy ? { approvedBy: l.approvedBy, approvedAt: new Date(l.approvedAt!) } : {}),
    })),
  });

  // ─── Calendar Events ────────────────────────────────────
  const calendarData = [
    { title: 'Republic Day', description: 'National holiday - flag hoisting and cultural program in school', eventType: 'HOLIDAY', startDate: '2025-01-26', endDate: '2025-01-26', color: '#EF4444' },
    { title: 'Annual Sports Day', description: 'Inter-house athletics and sports competition on school grounds', eventType: 'EVENT', startDate: '2025-02-15', endDate: '2025-02-15', color: '#3B82F6' },
    { title: 'Annual Day Celebration', description: 'Cultural program, prize distribution, and chief guest address', eventType: 'EVENT', startDate: '2025-03-20', endDate: '2025-03-20', color: '#8B5CF6' },
    { title: 'Parent-Teacher Meeting', description: 'Monthly PTM to discuss student progress and upcoming exams', eventType: 'MEETING', startDate: '2025-06-14', endDate: '2025-06-14', color: '#F59E0B' },
    { title: 'Mid-Term Examinations', description: 'Mid-term exams for all classes - Hindi, English, Maths, Science, SST', eventType: 'EXAM', startDate: '2025-07-10', endDate: '2025-07-18', color: '#EF4444' },
    { title: 'Summer Vacation', description: 'School closes for summer break. Reopens on July 1st.', eventType: 'HOLIDAY', startDate: '2025-05-01', endDate: '2025-06-30', color: '#10B981' },
    { title: 'Diwali Vacation', description: 'School closed for Diwali celebrations. Happy Diwali!', eventType: 'HOLIDAY', startDate: '2025-10-18', endDate: '2025-10-25', color: '#F97316' },
    { title: 'Independence Day', description: 'Independence Day celebration - flag hoisting, patriotic songs, and speeches', eventType: 'HOLIDAY', startDate: '2025-08-15', endDate: '2025-08-15', color: '#EF4444' },
  ];
  await db.calendarEvent.createMany({
    data: calendarData.map(e => ({
      title: e.title,
      description: e.description,
      eventType: e.eventType,
      startDate: new Date(e.startDate),
      endDate: new Date(e.endDate),
      isAllDay: true,
      color: e.color,
    })),
  });

  console.log('✅ Seed completed!');
  console.log('\n─── Login Credentials ────');
  console.log('Admin:   admin@school.com  / admin123');
  console.log('Teacher: priya@school.com  / teacher123');
  console.log('Teacher: amit@school.com   / teacher123');
  console.log('Parent:  suresh@mail.com   / parent123');
  console.log('Student: adm001@school.com / student123');

  // ─── Transport Routes ─────────────────────────────────────
  console.log('\n🚌 Seeding transport routes...');
  const transportRoutes = await Promise.all([
    db.transportRoute.create({
      data: {
        name: 'Route A - City Center',
        busNumber: 'KA-01-1234',
        driverName: 'Ramu K.',
        driverPhone: '+91 99887 76655',
        capacity: 40,
        vehicleType: 'BUS',
      },
    }),
    db.transportRoute.create({
      data: {
        name: 'Route B - Suburb',
        busNumber: 'KA-01-5678',
        driverName: 'Suresh M.',
        driverPhone: '+91 99887 76656',
        capacity: 30,
        vehicleType: 'VAN',
      },
    }),
    db.transportRoute.create({
      data: {
        name: 'Route C - Highway Area',
        busNumber: 'KA-01-9012',
        driverName: 'Ganesh B.',
        driverPhone: '+91 99887 76657',
        capacity: 20,
        vehicleType: 'AUTO',
      },
    }),
  ]);

  // Transport assignments (4 students)
  await Promise.all([
    db.transportAssignment.create({
      data: {
        studentId: students[0].id,
        routeId: transportRoutes[0].id,
        pickupPoint: 'MG Road Bus Stand',
        dropPoint: 'School Main Gate',
        fee: 1500,
        status: 'ACTIVE',
      },
    }),
    db.transportAssignment.create({
      data: {
        studentId: students[1].id,
        routeId: transportRoutes[0].id,
        pickupPoint: 'Lake View Junction',
        dropPoint: 'School Main Gate',
        fee: 1500,
        status: 'ACTIVE',
      },
    }),
    db.transportAssignment.create({
      data: {
        studentId: students[2].id,
        routeId: transportRoutes[1].id,
        pickupPoint: 'Suburb Market Square',
        dropPoint: 'School Back Gate',
        fee: 1200,
        status: 'ACTIVE',
      },
    }),
    db.transportAssignment.create({
      data: {
        studentId: students[4].id,
        routeId: transportRoutes[2].id,
        pickupPoint: 'Highway Toll Gate',
        dropPoint: 'School Back Gate',
        fee: 1000,
        status: 'ACTIVE',
      },
    }),
  ]);

  // ─── Library Books ────────────────────────────────────────
  console.log('📚 Seeding library books...');
  const books = await Promise.all([
    db.book.create({
      data: {
        title: 'NCERT Mathematics - Class 10',
        author: 'NCERT',
        isbn: '978-81-7450-634-0',
        category: 'TEXTBOOK',
        totalCopies: 15,
        availableCopies: 10,
        shelfLocation: 'A1-3',
        publisher: 'NCERT',
        publishedYear: 2024,
      },
    }),
    db.book.create({
      data: {
        title: 'NCERT Science - Class 10',
        author: 'NCERT',
        isbn: '978-81-7450-635-7',
        category: 'TEXTBOOK',
        totalCopies: 15,
        availableCopies: 8,
        shelfLocation: 'A1-5',
        publisher: 'NCERT',
        publishedYear: 2024,
      },
    }),
    db.book.create({
      data: {
        title: 'The Story of My Experiments with Truth',
        author: 'Mahatma Gandhi',
        isbn: '978-0-486-24593-1',
        category: 'NON_FICTION',
        totalCopies: 5,
        availableCopies: 3,
        shelfLocation: 'B2-1',
        publisher: 'Dover Publications',
        publishedYear: 1983,
      },
    }),
    db.book.create({
      data: {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        isbn: '978-0-06-112008-4',
        category: 'FICTION',
        totalCopies: 8,
        availableCopies: 5,
        shelfLocation: 'C1-2',
        publisher: 'HarperCollins',
        publishedYear: 2006,
      },
    }),
    db.book.create({
      data: {
        title: 'Wings of Fire',
        author: 'A.P.J. Abdul Kalam',
        isbn: '978-81-7371-146-6',
        category: 'NON_FICTION',
        totalCopies: 6,
        availableCopies: 4,
        shelfLocation: 'B2-3',
        publisher: 'Universities Press',
        publishedYear: 1999,
      },
    }),
    db.book.create({
      data: {
        title: 'Advanced English Grammar',
        author: 'Wren & Martin',
        isbn: '978-81-219-0131-3',
        category: 'REFERENCE',
        totalCopies: 10,
        availableCopies: 7,
        shelfLocation: 'D1-1',
        publisher: 'S. Chand',
        publishedYear: 2018,
      },
    }),
    db.book.create({
      data: {
        title: 'NCERT Hindi - Class 9',
        author: 'NCERT',
        isbn: '978-81-7450-628-9',
        category: 'TEXTBOOK',
        totalCopies: 12,
        availableCopies: 12,
        shelfLocation: 'A2-1',
        publisher: 'NCERT',
        publishedYear: 2024,
      },
    }),
    db.book.create({
      data: {
        title: 'Science Reporter - January 2025',
        author: 'NISCAIR',
        isbn: null,
        category: 'MAGAZINE',
        totalCopies: 3,
        availableCopies: 2,
        shelfLocation: 'E1-1',
        publisher: 'CSIR-NISCAIR',
        publishedYear: 2025,
      },
    }),
  ]);

  // ─── Book Issues ──────────────────────────────────────────
  console.log('📖 Seeding book issues...');
  await Promise.all([
    db.bookIssue.create({
      data: {
        bookId: books[0].id,
        studentId: students[0].id,
        issuedDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5),
        dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 10),
        status: 'ISSUED',
        fine: 0,
      },
    }),
    db.bookIssue.create({
      data: {
        bookId: books[3].id,
        studentId: students[1].id,
        issuedDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 20),
        dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6),
        returnedDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 8),
        status: 'RETURNED',
        fine: 10,
        remarks: 'Returned 2 days late',
      },
    }),
    db.bookIssue.create({
      data: {
        bookId: books[1].id,
        studentId: students[4].id,
        issuedDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 25),
        dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 11),
        status: 'OVERDUE',
        fine: 20,
        remarks: 'Reminder sent to parent',
      },
    }),
    db.bookIssue.create({
      data: {
        bookId: books[4].id,
        studentId: students[2].id,
        issuedDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2),
        dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 13),
        status: 'ISSUED',
        fine: 0,
      },
    }),
    db.bookIssue.create({
      data: {
        bookId: books[5].id,
        studentId: students[6].id,
        issuedDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30),
        dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 16),
        returnedDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 16),
        status: 'RETURNED',
        fine: 0,
      },
    }),
  ]);

  console.log('✅ Transport & Library seed completed!');

  // ─── Messages ────────────────────────────────────────────
  console.log('💬 Seeding messages...');
  await Promise.all([
    db.message.create({ data: { senderId: admin.id, receiverId: t1User.id, subject: 'Staff Meeting Reminder', content: 'Please attend the staff meeting scheduled for Monday at 3:00 PM in the conference room. Agenda: upcoming exam schedule and curriculum review.', priority: 'IMPORTANT' } }),
    db.message.create({ data: { senderId: t1User.id, receiverId: admin.id, subject: 'Re: Staff Meeting Reminder', content: 'Thank you for the reminder. I have prepared the Mathematics curriculum review document and will present it during the meeting.', priority: 'NORMAL' } }),
    db.message.create({ data: { senderId: admin.id, receiverId: parentUsers[0].user.id, subject: 'Fee Payment Confirmation', content: 'This is to confirm that we have received the tuition fee payment for Aarav Patel for the month of February. Receipt No: RCP4521. Amount: ₹6,000.', priority: 'NORMAL' } }),
    db.message.create({ data: { senderId: t1User.id, receiverId: parentUsers[0].user.id, subject: 'Aarav\'s Math Performance', content: 'Dear Parent, I wanted to inform you that Aarav has shown excellent improvement in Mathematics this term. His average score has increased from 72% to 88%. Keep up the good work!', priority: 'IMPORTANT' } }),
    db.message.create({ data: { senderId: parentUsers[0].user.id, receiverId: t1User.id, subject: 'Re: Aarav\'s Math Performance', content: 'Thank you so much for the update! We are very proud of Aarav. Could you recommend some additional practice material for the summer break?', priority: 'NORMAL' } }),
    db.message.create({ data: { senderId: admin.id, content: 'Dear students and parents, please note that the school timings will change from next Monday. New timings: 8:00 AM to 2:30 PM. This is effective from April 1st.', priority: 'IMPORTANT', isBroadcast: true } }),
    db.message.create({ data: { senderId: admin.id, content: 'IMPORTANT: The annual science exhibition has been rescheduled to March 28th due to unavoidable circumstances. All participants are requested to prepare accordingly.', priority: 'URGENT', isBroadcast: true } }),
    db.message.create({ data: { senderId: t2User.id, receiverId: admin.id, subject: 'Leave Application', content: 'I would like to apply for a 2-day leave on March 20-21 for personal reasons. I have arranged for a substitute teacher to cover my classes.', priority: 'NORMAL' } }),
  ]);

  // ─── School Events / Gallery ──────────────────────────────
  console.log('🎉 Seeding school events...');
  await Promise.all([
    db.schoolEvent.create({ data: { title: 'Annual Day Celebration 2025', description: 'A grand celebration showcasing student talent through dance, drama, music, and art. Chief Guest: Prof. Anand Sharma, Vice Chancellor of Delhi University.', eventDate: new Date('2025-03-20'), eventType: 'CELEBRATION', venue: 'School Auditorium', organizer: 'Cultural Committee', status: 'COMPLETED', highlights: JSON.stringify(['Over 200 students participated', 'Chief Guest felicitated top performers', 'Parent attendance: 350+', 'New school song premiered']) } }),
    db.schoolEvent.create({ data: { title: 'Inter-House Sports Tournament', description: 'Annual sports competition between Emerald, Ruby, Sapphire, and Topaz houses. Events include track & field, basketball, cricket, and badminton.', eventDate: new Date('2025-02-15'), eventType: 'SPORTS', venue: 'School Sports Ground', organizer: 'Sports Department', status: 'COMPLETED', highlights: JSON.stringify(['Emerald House won overall championship', '3 new school records broken', 'Best Athlete: Arjun Singh (Class 10)']) } }),
    db.schoolEvent.create({ data: { title: 'Science Exhibition 2025', description: 'Students present innovative science projects and experiments. Topics include renewable energy, water purification, AI applications, and space exploration.', eventDate: new Date('2025-03-28'), eventType: 'ACADEMIC', venue: 'Science Labs & Exhibition Hall', organizer: 'Science Department', status: 'UPCOMING', highlights: JSON.stringify(['45 projects registered', 'External judges from IIT Delhi', 'Cash prizes for top 3 projects']) } }),
    db.schoolEvent.create({ data: { title: 'Republic Day Celebration', description: 'Flag hoisting ceremony followed by cultural program including patriotic songs, speeches, and a march past by all four houses.', eventDate: new Date('2025-01-26'), eventType: 'CELEBRATION', venue: 'School Ground', organizer: 'Admin Department', status: 'COMPLETED', highlights: JSON.stringify(['Flag hoisted by District Collector', 'NCC cadets performed march past', 'Patriotic song competition held']) } }),
    db.schoolEvent.create({ data: { title: 'Educational Field Trip - Nehru Planetarium', description: 'One-day educational trip to Nehru Planetarium and National Science Centre for Class 9 students.', eventDate: new Date('2025-04-10'), eventType: 'FIELD_TRIP', venue: 'Nehru Planetarium, New Delhi', organizer: 'Priya Sharma', status: 'UPCOMING', highlights: JSON.stringify(['45 students from Class 9', 'Departure: 8:00 AM from school', 'Carry lunch and water bottle']) } }),
    db.schoolEvent.create({ data: { title: 'Holi Cultural Program', description: 'Pre-Holi celebration with rangoli competition, folk dance performances, and a special assembly.', eventDate: new Date('2025-03-13'), eventType: 'CULTURAL', venue: 'School Auditorium', organizer: 'Cultural Committee', status: 'COMPLETED', highlights: JSON.stringify(['Best rangoli: Class 10A', 'Folk dance: 12 performances', 'Eco-friendly colors only']) } }),
  ]);

  console.log('✅ Messages & Events seed completed!');

  // ─── Notification Templates ─────────────────────────────
  console.log('📋 Seeding notification templates...');
  await Promise.all([
    db.notificationTemplate.create({
      data: {
        name: 'Fee Payment Reminder',
        type: 'EMAIL',
        subject: 'Fee Payment Due - {{studentName}}',
        body: 'Dear {{parentName}},\n\nThis is a gentle reminder that the fee of ₹{{amount}} for {{studentName}} is due on {{dueDate}}. Please ensure timely payment to avoid late charges.\n\nYou can make the payment online through the school portal or at the school office.\n\nRegards,\nVidya Mandir School Accounts Department',
        variables: JSON.stringify(['parentName', 'studentName', 'amount', 'dueDate']),
        category: 'FEE',
        isActive: true,
      },
    }),
    db.notificationTemplate.create({
      data: {
        name: 'Attendance Alert',
        type: 'SMS',
        body: '{{parentName}}, {{studentName}} was marked {{status}} today ({{date}}). If you believe this is incorrect, please contact the class teacher within 24 hours. - Vidya Mandir School',
        variables: JSON.stringify(['parentName', 'studentName', 'status', 'date']),
        category: 'ATTENDANCE',
        isActive: true,
      },
    }),
    db.notificationTemplate.create({
      data: {
        name: 'Exam Schedule Notification',
        type: 'IN_APP',
        body: 'Dear students, {{examName}} for {{subject}} is scheduled on {{examDate}} at {{examTime}}. Please ensure you are well-prepared. All the best!',
        variables: JSON.stringify(['examName', 'subject', 'examDate', 'examTime']),
        category: 'EXAM',
        isActive: true,
      },
    }),
    db.notificationTemplate.create({
      data: {
        name: 'Transport Delay Alert',
        type: 'SMS',
        body: 'Parents, Route {{routeName}} is delayed by {{delayMinutes}} minutes today due to {{reason}}. Estimated arrival time at pickup point: {{eta}}. We apologize for the inconvenience. - Vidya Mandir Transport',
        variables: JSON.stringify(['routeName', 'delayMinutes', 'reason', 'eta']),
        category: 'TRANSPORT',
        isActive: true,
      },
    }),
    db.notificationTemplate.create({
      data: {
        name: 'General Announcement',
        type: 'IN_APP',
        body: '{{message}}',
        variables: JSON.stringify(['message']),
        category: 'GENERAL',
        isActive: true,
      },
    }),
    db.notificationTemplate.create({
      data: {
        name: 'Low Attendance Warning',
        type: 'EMAIL',
        subject: 'Low Attendance Warning - {{studentName}}',
        body: 'Dear {{parentName}},\n\nWe wish to inform you that {{studentName}}\'s attendance is currently {{percentage}}%, which is below the required minimum of 75%.\n\nAs per school policy, students with attendance below 75% may not be permitted to appear for examinations. We request you to ensure regular attendance going forward.\n\nIf there are any medical or personal reasons for the absence, please submit the necessary documentation to the class teacher.\n\nRegards,\nVidya Mandir School Administration',
        variables: JSON.stringify(['parentName', 'studentName', 'percentage']),
        category: 'ATTENDANCE',
        isActive: true,
      },
    }),
  ]);

  console.log('✅ Notification Templates seed completed!');
}

seed().catch(e => { console.error('Seed failed:', e.message); process.exit(1); }).finally(() => process.exit(0));
