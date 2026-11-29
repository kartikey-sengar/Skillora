import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Bid from '@/models/Bid';
import Opportunity from '@/models/Opportunity';
import User from '@/models/User';
import Project from '@/models/Project';
import Notification from '@/models/Notification';
import AcademicEvent from '@/models/AcademicEvent';
import mongoose from 'mongoose';
import { CAPABILITY_TIER_ORDER } from '@/lib/constants';

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || '';
    const opportunityId = searchParams.get('opportunityId') || '';
    const skip = (page - 1) * limit;

    const query = {};
    if (session.user.role === 'student') {
      query.studentId = session.user.id;
    }
    if (status) query.status = status;
    if (opportunityId) query.opportunityId = opportunityId;

    const [bids, total] = await Promise.all([
      Bid.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('studentId', 'name studentId department capabilityTier skills')
        .populate('opportunityId', 'title budget deadline category requiredSkills')
        .populate('reviewedBy', 'name')
        .lean(),
      Bid.countDocuments(query),
    ]);

    return NextResponse.json({ bids, total, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch bids' }, { status: 500 });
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
    const { opportunityId, proposedAmount, proposal, estimatedDelivery, relevantSkills, additionalNotes } = body;

    // Check opportunity exists and is open
    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity || opportunity.status !== 'open') {
      return NextResponse.json({ error: 'Opportunity is not available for bidding' }, { status: 400 });
    }

    // Check student eligibility
    const student = await User.findById(session.user.id).select('capabilityTier accountStatus');
    if (student.accountStatus !== 'active') {
      return NextResponse.json({ error: 'Your account must be active to submit bids' }, { status: 403 });
    }

    const tierIdx = CAPABILITY_TIER_ORDER.indexOf(student.capabilityTier);
    const reqTierIdx = CAPABILITY_TIER_ORDER.indexOf(opportunity.minimumTier);
    if (tierIdx < reqTierIdx) {
      return NextResponse.json({ error: 'You do not meet the capability tier requirement for this opportunity' }, { status: 403 });
    }

    // Check deadline
    if (new Date() > new Date(opportunity.deadline)) {
      return NextResponse.json({ error: 'The bidding deadline for this opportunity has passed' }, { status: 400 });
    }

    // Check academic blackout
    const now = new Date();
    const blackout = await AcademicEvent.findOne({
      startDate: { $lte: now },
      endDate: { $gte: now },
      restrictAllocations: true,
    });
    if (blackout) {
      return NextResponse.json({
        error: `Bidding is restricted during "${blackout.title}". Please wait until it ends.`
      }, { status: 403 });
    }

    // Check no active bid already
    const existingBid = await Bid.findOne({
      studentId: session.user.id,
      opportunityId,
      status: { $in: ['pending', 'shortlisted'] },
    });
    if (existingBid) {
      return NextResponse.json({ error: 'You already have an active bid for this opportunity' }, { status: 400 });
    }

    const bid = await Bid.create({
      studentId: session.user.id,
      opportunityId,
      proposedAmount,
      proposal,
      estimatedDelivery,
      relevantSkills: relevantSkills || [],
      additionalNotes,
      status: 'pending',
    });

    // Notify admin
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      await Notification.create({
        userId: admin._id,
        title: 'New Bid Submitted',
        message: `${student.name || 'A student'} submitted a bid for "${opportunity.title}"`,
        type: 'bid',
        link: '/admin/bids',
      });
    }

    return NextResponse.json({ bid }, { status: 201 });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ error: 'You already have a bid for this opportunity' }, { status: 400 });
    }
    console.error('Bid create error:', error);
    return NextResponse.json({ error: 'Failed to submit bid' }, { status: 500 });
  }
}
