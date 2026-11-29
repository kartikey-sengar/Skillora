import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Earning from '@/models/Earning';
import Notification from '@/models/Notification';
import User from '@/models/User';

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || '';
    const studentId = searchParams.get('studentId') || '';
    const skip = (page - 1) * limit;

    const query = {};
    if (session.user.role === 'student') query.studentId = session.user.id;
    if (status) query.verificationStatus = status;
    if (studentId && session.user.role === 'admin') query.studentId = studentId;

    const [earnings, total] = await Promise.all([
      Earning.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('studentId', 'name studentId department')
        .populate('projectId', 'title')
        .populate('verifiedBy', 'name')
        .lean(),
      Earning.countDocuments(query),
    ]);

    // Summary stats
    const summary = await Earning.aggregate([
      { $match: session.user.role === 'student' ? { studentId: new mongoose.Types.ObjectId(session.user.id) } : {} },
      { $group: { _id: '$verificationStatus', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);

    return NextResponse.json({ earnings, total, totalPages: Math.ceil(total / limit), summary });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch earnings' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const body = await request.json();
    const { projectId, amount, paymentDate, paymentReference, proofUrl, description, additionalNotes } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Valid amount is required' }, { status: 400 });
    }

    const earning = await Earning.create({
      studentId: session.user.id,
      projectId: projectId || undefined,
      amount: parseFloat(amount),
      paymentDate: new Date(paymentDate),
      paymentReference,
      proofUrl,
      description,
      additionalNotes,
      verificationStatus: 'pending',
    });

    // Notify admin
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      const student = await User.findById(session.user.id).select('name');
      await Notification.create({
        userId: admin._id,
        title: 'Earning Submitted for Verification',
        message: `${student?.name} submitted an earning of ₹${amount} for verification.`,
        type: 'earning',
        link: '/admin/earnings',
      });
    }

    return NextResponse.json({ earning }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to submit earning' }, { status: 500 });
  }
}
