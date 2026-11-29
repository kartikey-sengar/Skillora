import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Earning from '@/models/Earning';
import Notification from '@/models/Notification';

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const earning = await Earning.findById(params.id)
      .populate('studentId', 'name studentId department')
      .populate('projectId', 'title')
      .populate('verifiedBy', 'name')
      .lean();

    if (!earning) return NextResponse.json({ error: 'Earning not found' }, { status: 404 });

    if (session.user.role === 'student' && earning.studentId._id.toString() !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ earning });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch earning' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const body = await request.json();
    const { action, verificationNotes } = body;

    const earning = await Earning.findById(params.id).populate('studentId', 'name _id');
    if (!earning) return NextResponse.json({ error: 'Earning not found' }, { status: 404 });

    if (earning.verificationStatus === 'verified') {
      return NextResponse.json({ error: 'Verified earnings cannot be modified' }, { status: 400 });
    }

    if (action === 'verify') {
      earning.verificationStatus = 'verified';
      earning.verifiedBy = session.user.id;
      earning.verifiedAt = new Date();
      earning.verificationNotes = verificationNotes;

      await Notification.create({
        userId: earning.studentId._id,
        title: 'Earning Verified',
        message: `Your earning of ₹${earning.amount} has been verified and added to your record.`,
        type: 'earning',
        link: '/student/earnings',
      });
    } else if (action === 'reject') {
      earning.verificationStatus = 'rejected';
      earning.verifiedBy = session.user.id;
      earning.verifiedAt = new Date();
      earning.verificationNotes = verificationNotes;

      await Notification.create({
        userId: earning.studentId._id,
        title: 'Earning Verification Issue',
        message: `Your earning submission of ₹${earning.amount} was not verified. ${verificationNotes || ''}`,
        type: 'earning',
        link: '/student/earnings',
      });
    }

    await earning.save();
    return NextResponse.json({ earning });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update earning' }, { status: 500 });
  }
}
