const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Load .env.local if present
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillora';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@skillora.edu';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@Skillora2024';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Programme Coordinator';

async function seed() {
  console.log('Connecting to MongoDB:', MONGODB_URI);
  await mongoose.connect(MONGODB_URI);

  // Clear existing data for clean demo seed
  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  for (const col of collections) {
    await db.collection(col.name).deleteMany({});
  }

  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const studentHash = await bcrypt.hash('Student@123', 12);

  // 1. Admin
  const adminRes = await db.collection('users').insertOne({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL.toLowerCase(),
    passwordHash: adminHash,
    role: 'admin',
    accountStatus: 'active',
    capabilityTier: 'expert',
    skills: ['Programme Management', 'Academic Governance'],
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  const adminId = adminRes.insertedId;

  // 2. 10 Sample Students
  const studentProfiles = [
    { name: 'Arjun Sharma', email: 'arjun@student.edu', studentId: 'STU2024001', department: 'Computer Science', academicYear: 'Third Year', capabilityTier: 'advanced', accountStatus: 'active', skills: ['React', 'Next.js', 'Node.js', 'MongoDB'] },
    { name: 'Priya Nair', email: 'priya@student.edu', studentId: 'STU2024002', department: 'Information Technology', academicYear: 'Third Year', capabilityTier: 'intermediate', accountStatus: 'active', skills: ['UI/UX Design', 'Figma', 'Tailwind CSS'] },
    { name: 'Rohan Verma', email: 'rohan@student.edu', studentId: 'STU2024003', department: 'Computer Science', academicYear: 'Fourth Year', capabilityTier: 'expert', accountStatus: 'active', skills: ['Python', 'Machine Learning', 'Data Analysis'] },
    { name: 'Ananya Iyer', email: 'ananya@student.edu', studentId: 'STU2024004', department: 'Business Administration', academicYear: 'Second Year', capabilityTier: 'intermediate', accountStatus: 'active', skills: ['Content Writing', 'Digital Marketing', 'SEO'] },
    { name: 'Vikram Patel', email: 'vikram@student.edu', studentId: 'STU2024005', department: 'Electronics & Communication', academicYear: 'Third Year', capabilityTier: 'beginner', accountStatus: 'active', skills: ['JavaScript', 'HTML', 'CSS'] },
    { name: 'Sneha Kulkarni', email: 'sneha@student.edu', studentId: 'STU2024006', department: 'Information Technology', academicYear: 'Second Year', capabilityTier: 'intermediate', accountStatus: 'active', skills: ['React Native', 'Flutter', 'Firebase'] },
    { name: 'Kabir Mehta', email: 'kabir@student.edu', studentId: 'STU2024007', department: 'Computer Science', academicYear: 'Fourth Year', capabilityTier: 'advanced', accountStatus: 'active', skills: ['Node.js', 'PostgreSQL', 'REST API'] },
    { name: 'Divya Menon', email: 'divya@student.edu', studentId: 'STU2024008', department: 'Arts & Humanities', academicYear: 'Third Year', capabilityTier: 'beginner', accountStatus: 'active', skills: ['Graphic Design', 'Photoshop', 'Illustrator'] },
    { name: 'Aditya Rao', email: 'aditya@student.edu', studentId: 'STU2024009', department: 'Mechanical Engineering', academicYear: 'Second Year', capabilityTier: 'beginner', accountStatus: 'pending', skills: ['Excel', 'Data Analysis'] },
    { name: 'Meera Joshi', email: 'meera@student.edu', studentId: 'STU2024010', department: 'Commerce', academicYear: 'First Year', capabilityTier: 'beginner', accountStatus: 'pending', skills: ['Content Writing', 'Communication'] },
  ];

  const studentDocs = studentProfiles.map((s) => ({
    ...s,
    passwordHash: studentHash,
    role: 'student',
    bio: `Dedicated ${s.department} student building real-world freelancing experience on SKILLORA.`,
    createdAt: new Date(Date.now() - 45 * 86400000),
    updatedAt: new Date(),
  }));

  const studentRes = await db.collection('users').insertMany(studentDocs);
  const studentIds = Object.values(studentRes.insertedIds);

  // 3. Programme Settings
  await db.collection('programmesettings').insertOne({
    institutionName: 'SKILLORA Institute of Technology',
    weeklyHourLimit: 15,
    registrationRequiresApproval: true,
    capabilityTierRules: {
      beginner: { minTrainings: 0, minEarnings: 0 },
      intermediate: { minTrainings: 2, minEarnings: 5000 },
      advanced: { minTrainings: 5, minEarnings: 25000 },
      expert: { minTrainings: 10, minEarnings: 100000 },
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // 4. Trainings
  const trainingRes = await db.collection('trainings').insertMany([
    {
      title: 'Full-Stack Next.js Foundations',
      description: 'Learn App Router, Server Actions, MongoDB integration, and production deployment.',
      category: 'Web Development',
      requiredSkills: ['JavaScript', 'React', 'Next.js'],
      duration: 18,
      difficulty: 'intermediate',
      targetTier: 'advanced',
      status: 'active',
      modules: [
        { title: 'Next.js App Router & Routing', duration: 4, order: 1 },
        { title: 'Database Modeling with Mongoose', duration: 6, order: 2 },
        { title: 'Authentication & Role Security', duration: 4, order: 3 },
        { title: 'Capstone Client Portal', duration: 4, order: 4 },
      ],
      createdBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      title: 'UI/UX Design Systems with Figma',
      description: 'Master component libraries, design tokens, and dark-mode fintech interfaces.',
      category: 'Design',
      requiredSkills: ['UI/UX Design', 'Figma'],
      duration: 12,
      difficulty: 'beginner',
      targetTier: 'intermediate',
      status: 'active',
      modules: [
        { title: 'Design Tokens & Color Theory', duration: 4, order: 1 },
        { title: 'Responsive Dashboard Layouts', duration: 4, order: 2 },
        { title: 'Interactive Prototyping', duration: 4, order: 3 },
      ],
      createdBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      title: 'Applied Python Data Analytics',
      description: 'Clean datasets, build visual reports, and deliver actionable insights for clients.',
      category: 'Data Science',
      requiredSkills: ['Python', 'Data Analysis'],
      duration: 15,
      difficulty: 'intermediate',
      targetTier: 'advanced',
      status: 'active',
      modules: [
        { title: 'Data Cleaning & Transformation', duration: 5, order: 1 },
        { title: 'Exploratory Visualization', duration: 5, order: 2 },
        { title: 'Client Reporting Deliverable', duration: 5, order: 3 },
      ],
      createdBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
  const trainingIds = Object.values(trainingRes.insertedIds);

  // Training progress for Arjun
  await db.collection('trainingprogresses').insertOne({
    studentId: studentIds[0],
    trainingId: trainingIds[0],
    completionPercentage: 100,
    completedModules: [0, 1, 2, 3],
    status: 'completed',
    completedAt: new Date(Date.now() - 20 * 86400000),
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // 5. Opportunities
  const oppRes = await db.collection('opportunities').insertMany([
    {
      title: 'E-Commerce Analytics Dashboard',
      description: 'Build a dark-mode analytics dashboard with interactive charts and CSV export for a retail client.',
      category: 'Web Development',
      requiredSkills: ['React', 'Next.js', 'Tailwind CSS'],
      minimumTier: 'beginner',
      budget: { min: 12000, max: 18000, currency: 'INR' },
      deadline: new Date(Date.now() + 21 * 86400000),
      expectedDelivery: 14,
      estimatedHours: 24,
      availablePositions: 2,
      filledPositions: 1,
      clientName: 'NexaRetail Pvt Ltd',
      status: 'open',
      createdBy: adminId,
      createdAt: new Date(Date.now() - 10 * 86400000),
      updatedAt: new Date(),
    },
    {
      title: 'SaaS Brand Identity & Figma UI Kit',
      description: 'Design a cohesive UI kit and landing page prototype for an ed-tech startup.',
      category: 'UI/UX Design',
      requiredSkills: ['Figma', 'UI/UX Design'],
      minimumTier: 'beginner',
      budget: { min: 8000, max: 12000, currency: 'INR' },
      deadline: new Date(Date.now() + 18 * 86400000),
      expectedDelivery: 10,
      estimatedHours: 16,
      availablePositions: 1,
      filledPositions: 0,
      clientName: 'LearnSphere',
      status: 'open',
      createdBy: adminId,
      createdAt: new Date(Date.now() - 5 * 86400000),
      updatedAt: new Date(),
    },
    {
      title: 'Customer Churn Prediction Pipeline',
      description: 'Analyze 50k customer records and build a clean churn risk report.',
      category: 'Data Analysis',
      requiredSkills: ['Python', 'Machine Learning', 'Data Analysis'],
      minimumTier: 'intermediate',
      budget: { min: 15000, max: 25000, currency: 'INR' },
      deadline: new Date(Date.now() + 25 * 86400000),
      expectedDelivery: 18,
      estimatedHours: 28,
      availablePositions: 1,
      filledPositions: 0,
      clientName: 'FinPulse Analytics',
      status: 'open',
      createdBy: adminId,
      createdAt: new Date(Date.now() - 3 * 86400000),
      updatedAt: new Date(),
    },
  ]);
  const oppIds = Object.values(oppRes.insertedIds);

  // 6. Bids
  const bidRes = await db.collection('bids').insertMany([
    {
      studentId: studentIds[0],
      opportunityId: oppIds[0],
      proposedAmount: 15000,
      proposal: 'I have built 3 production Next.js + Recharts dashboards and can deliver clean, responsive code within 12 days.',
      estimatedDelivery: 12,
      relevantSkills: ['React', 'Next.js', 'Tailwind CSS'],
      status: 'accepted',
      reviewedBy: adminId,
      reviewedAt: new Date(Date.now() - 8 * 86400000),
      reviewNotes: 'Strong portfolio and realistic timeline.',
      createdAt: new Date(Date.now() - 9 * 86400000),
      updatedAt: new Date(),
    },
    {
      studentId: studentIds[1],
      opportunityId: oppIds[1],
      proposedAmount: 10000,
      proposal: 'Experienced in Figma design systems and dark-mode SaaS interfaces.',
      estimatedDelivery: 9,
      relevantSkills: ['Figma', 'UI/UX Design'],
      status: 'pending',
      createdAt: new Date(Date.now() - 2 * 86400000),
      updatedAt: new Date(),
    },
    {
      studentId: studentIds[2],
      opportunityId: oppIds[2],
      proposedAmount: 20000,
      proposal: 'I can deliver an interpretable churn model and executive summary notebook.',
      estimatedDelivery: 15,
      relevantSkills: ['Python', 'Machine Learning'],
      status: 'shortlisted',
      reviewedBy: adminId,
      reviewedAt: new Date(Date.now() - 1 * 86400000),
      createdAt: new Date(Date.now() - 2 * 86400000),
      updatedAt: new Date(),
    },
  ]);
  const bidIds = Object.values(bidRes.insertedIds);

  // 7. Projects
  const projRes = await db.collection('projects').insertOne({
    opportunityId: oppIds[0],
    bidId: bidIds[0],
    studentId: studentIds[0],
    title: 'E-Commerce Analytics Dashboard',
    agreedAmount: 15000,
    deadline: new Date(Date.now() + 14 * 86400000),
    status: 'completed',
    allocatedAt: new Date(Date.now() - 8 * 86400000),
    completedAt: new Date(Date.now() - 2 * 86400000),
    completionDetails: {
      description: 'Delivered full Next.js dashboard with Recharts visualizations and CSV export.',
      deliverableLinks: ['https://github.com/skillora-demo/ecommerce-dashboard'],
      submittedAt: new Date(Date.now() - 3 * 86400000),
    },
    reviewedBy: adminId,
    reviewNotes: 'Excellent implementation and clean UI.',
    createdAt: new Date(Date.now() - 8 * 86400000),
    updatedAt: new Date(),
  });
  const projectId = projRes.insertedId;

  // 8. Earnings (Verified + Pending)
  await db.collection('earnings').insertMany([
    {
      studentId: studentIds[0],
      projectId,
      amount: 15000,
      paymentDate: new Date(Date.now() - 2 * 86400000),
      paymentReference: 'UTR-2026-99104',
      proofUrl: 'https://example.com/receipt-99104',
      description: 'Milestone payout for E-Commerce Analytics Dashboard',
      verificationStatus: 'verified',
      verifiedBy: adminId,
      verifiedAt: new Date(Date.now() - 1 * 86400000),
      verificationNotes: 'Verified against client remittance.',
      createdAt: new Date(Date.now() - 2 * 86400000),
      updatedAt: new Date(),
    },
    {
      studentId: studentIds[2],
      amount: 12500,
      paymentDate: new Date(Date.now() - 35 * 86400000),
      paymentReference: 'UTR-2026-88412',
      description: 'Data cleaning engagement',
      verificationStatus: 'verified',
      verifiedBy: adminId,
      verifiedAt: new Date(Date.now() - 34 * 86400000),
      createdAt: new Date(Date.now() - 35 * 86400000),
      updatedAt: new Date(),
    },
    {
      studentId: studentIds[6],
      amount: 9500,
      paymentDate: new Date(),
      paymentReference: 'UTR-2026-77301',
      description: 'API Integration sprint',
      verificationStatus: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  // 9. Work Logs
  const now = new Date();
  const day = now.getDay();
  const diffToMon = (day === 0 ? -6 : 1) - day;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() + diffToMon);
  weekStart.setHours(0, 0, 0, 0);

  await db.collection('worklogs').insertMany([
    {
      studentId: studentIds[0],
      projectId,
      date: now,
      hours: 3.5,
      description: 'Implemented Recharts area graphs and responsive table layout.',
      weekStart,
      createdAt: now,
      updatedAt: now,
    },
    {
      studentId: studentIds[0],
      projectId,
      date: new Date(now.getTime() - 86400000),
      hours: 4.0,
      description: 'Built API endpoints and Zod validation schemas.',
      weekStart,
      createdAt: now,
      updatedAt: now,
    },
  ]);

  // 10. Academic Events
  await db.collection('academicevents').insertMany([
    {
      title: 'Mid-Semester Examinations',
      eventType: 'examination',
      startDate: new Date(Date.now() + 30 * 86400000),
      endDate: new Date(Date.now() + 37 * 86400000),
      description: 'All new project allocations are paused during mid-semester exams.',
      restrictAllocations: true,
      restrictNewWork: true,
      createdBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      title: 'Annual Tech & Venture Symposium',
      eventType: 'academic-break',
      startDate: new Date(Date.now() + 12 * 86400000),
      endDate: new Date(Date.now() + 14 * 86400000),
      description: 'Institutional showcase for student freelance ventures.',
      restrictAllocations: false,
      restrictNewWork: false,
      createdBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  // 11. Notifications
  await db.collection('notifications').insertMany([
    {
      userId: studentIds[0],
      title: 'Earning Verified',
      message: 'Your earning of ₹15,000 for E-Commerce Analytics Dashboard has been verified.',
      type: 'earning',
      readStatus: false,
      link: '/student/earnings',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      userId: adminId,
      title: '2 Pending Student Approvals',
      message: 'Aditya Rao and Meera Joshi are awaiting account approval.',
      type: 'account',
      readStatus: false,
      link: '/admin/students',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  console.log('Seed completed successfully!');
  console.log(`Admin Login: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log('Student Login: arjun@student.edu / Student@123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
