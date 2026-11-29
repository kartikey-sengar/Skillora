import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Notification from '@/models/Notification';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  studentId: z.string().min(3),
  department: z.string().min(1),
  academicYear: z.string().min(1),
  password: z.string().min(8),
  skills: z.array(z.string()).optional(),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    await connectDB();

    const { name, email, studentId, department, academicYear, password, skills } = parsed.data;

    // Check duplicates
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 400 });
    }

    const existingStudentId = await User.findOne({ studentId });
    if (existingStudentId) {
      return NextResponse.json({ error: 'This student ID is already registered' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      studentId,
      department,
      academicYear,
      skills: skills || [],
      passwordHash,
      role: 'student',
      accountStatus: 'pending',
    });

    // Notify admin
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      await Notification.create({
        userId: admin._id,
        title: 'New Student Registration',
        message: `${name} (${studentId}) has registered and is awaiting approval.`,
        type: 'account',
        link: `/admin/students`,
      });
    }

    return NextResponse.json(
      { message: 'Registration successful. Awaiting admin approval.', userId: user._id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Registration failed. Please try again.' }, { status: 500 });
  }
}
