import { db } from '@/lib/db';

async function seedExtra() {
  console.log('🌱 Seeding homework and timetable data...');

  // Get existing data
  const classes = await db.class.findMany();
  const subjects = await db.subject.findMany();
  const admin = await db.user.findFirst({ where: { role: 'ADMIN' } });

  if (classes.length === 0 || subjects.length === 0 || !admin) {
    console.error('❌ Base seed data not found. Run main seed first.');
    process.exit(1);
  }

  // Clear existing homework and timetable data
  await db.timetableSlot.deleteMany();
  await db.homework.deleteMany();

  const today = new Date();

  // ─── Homework ────────────────────────────────────────────
  const homeworkData = [
    // Class 8-A
    { classIdx: 0, subjectIdx: 0, title: 'Algebra Practice', desc: 'Complete exercises 5.1 to 5.5 from the textbook. Show all working steps clearly.', daysAhead: 3 },
    { classIdx: 0, subjectIdx: 1, title: 'Lab Report: Photosynthesis', desc: 'Write a detailed lab report on the photosynthesis experiment conducted in class. Include diagrams and observations.', daysAhead: 5 },
    { classIdx: 0, subjectIdx: 2, title: 'Essay Writing', desc: 'Write a 300-word essay on "My Favorite Festival". Use proper paragraph structure with an introduction, body, and conclusion.', daysAhead: 2 },
    { classIdx: 0, subjectIdx: 3, title: 'Hindi Grammar Practice', desc: 'Complete the worksheet on Sandhi and Samas. Practice all 10 exercises given on page 45.', daysAhead: 4 },
    { classIdx: 0, subjectIdx: 4, title: 'Map Work - India', desc: 'Mark all major rivers, mountain ranges, and capitals of states on the outline map of India provided.', daysAhead: 6 },

    // Class 9-A
    { classIdx: 1, subjectIdx: 0, title: 'Trigonometry Problems', desc: 'Solve all problems from Chapter 8 (Trigonometry). Focus on proving identities and application problems.', daysAhead: 2 },
    { classIdx: 1, subjectIdx: 1, title: 'Physics Numericals', desc: 'Complete 20 numerical problems on Laws of Motion from the reference book. Show formulas and units.', daysAhead: 4 },
    { classIdx: 1, subjectIdx: 2, title: 'Letter to the Editor', desc: 'Write a formal letter to the editor of a newspaper about the need for better playground facilities in your area.', daysAhead: 3 },
    { classIdx: 1, subjectIdx: 3, title: 'Hindi Comprehension', desc: 'Read the chapter "Do Bailo ki Katha" and answer all the questions given at the end of the chapter.', daysAhead: 5 },
    { classIdx: 1, subjectIdx: 4, title: 'Project: French Revolution', desc: 'Prepare a 5-page project on the French Revolution covering its causes, key events, and impact. Include pictures.', daysAhead: 7 },

    // Class 10-A
    { classIdx: 2, subjectIdx: 0, title: 'Quadratic Equations', desc: 'Solve all exercise problems from Chapter 4. Practice using both factorization and quadratic formula methods.', daysAhead: 1 },
    { classIdx: 2, subjectIdx: 1, title: 'Chemistry: Periodic Table', desc: 'Learn the first 30 elements with their atomic numbers, symbols, and electronic configuration. Prepare for a quiz.', daysAhead: 3 },
    { classIdx: 2, subjectIdx: 2, title: 'Shakespeare Analysis', desc: 'Read Act 3 of "The Merchant of Venice" and write character sketches of Portia and Shylock (200 words each).', daysAhead: 5 },
    { classIdx: 2, subjectIdx: 3, title: 'Hindi Letter Writing', desc: 'Write an informal letter to your friend inviting them to spend the summer vacation with you.', daysAhead: 2 },
    { classIdx: 2, subjectIdx: 4, title: 'Economics Project', desc: 'Prepare a chart comparing the GDP, literacy rate, and HDI of India, China, and USA. Use recent data from 2024.', daysAhead: 8 },
  ];

  for (const hw of homeworkData) {
    const dueDate = new Date(today);
    dueDate.setDate(dueDate.getDate() + hw.daysAhead);
    await db.homework.create({
      data: {
        classId: classes[hw.classIdx].id,
        subjectId: subjects[hw.subjectIdx].id,
        title: hw.title,
        description: hw.desc,
        dueDate,
        createdBy: admin.id,
        isActive: true,
      },
    });
  }
  console.log(`✅ Created ${homeworkData.length} homework entries`);

  // ─── Timetable ───────────────────────────────────────────
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const periods = [
    { start: '08:00', end: '08:45' },
    { start: '08:45', end: '09:30' },
    { start: '09:30', end: '10:15' },
    { start: '10:30', end: '11:15' },
    { start: '11:15', end: '12:00' },
    { start: '12:00', end: '12:45' },
  ];

  // Timetable configuration per class (subject index order per day)
  const classTimetable = [
    // Class 8-A: Math, Sci, Eng, Hin, SST
    { rooms: ['Room 101', 'Lab 1', 'Room 101', 'Room 101', 'Room 101'], schedule: [[0,1,2,3,4,0],[1,2,3,4,0,1],[2,3,4,0,1,2],[3,4,0,1,2,3],[4,0,1,2,3,4]] },
    // Class 9-A: Math, Sci, Eng, Hin, SST
    { rooms: ['Room 201', 'Lab 2', 'Room 201', 'Room 201', 'Room 201'], schedule: [[0,2,1,4,3,0],[1,3,2,0,4,1],[2,4,3,1,0,2],[3,0,4,2,1,3],[4,1,0,3,2,4]] },
    // Class 10-A: Math, Sci, Eng, Hin, SST
    { rooms: ['Room 301', 'Lab 1', 'Room 301', 'Room 301', 'AV Hall'], schedule: [[0,1,2,3,4,0],[1,0,3,4,2,1],[2,4,0,1,3,2],[3,2,4,0,1,3],[4,3,1,2,0,4]] },
  ];

  let totalSlots = 0;
  for (let cIdx = 0; cIdx < classes.length; cIdx++) {
    const config = classTimetable[cIdx];
    for (let dIdx = 0; dIdx < days.length; dIdx++) {
      for (let pIdx = 0; pIdx < periods.length; pIdx++) {
        const subIdx = config.schedule[dIdx][pIdx];
        await db.timetableSlot.create({
          data: {
            classId: classes[cIdx].id,
            subjectId: subjects[subIdx].id,
            day: days[dIdx],
            startTime: periods[pIdx].start,
            endTime: periods[pIdx].end,
            room: config.rooms[subIdx],
          },
        });
        totalSlots++;
      }
    }
  }
  console.log(`✅ Created ${totalSlots} timetable slots`);
  console.log('🎉 Seed extra completed!');
}

seedExtra()
  .catch((e: Error) => {
    console.error('Seed failed:', e.message);
    process.exit(1);
  })
  .finally(() => process.exit(0));
