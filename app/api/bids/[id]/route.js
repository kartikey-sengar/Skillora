import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Bid from '@/models/Bid';
import Project from '@/models/Project';
import Opportunity from '@/models/Opportunity';
import Notification from '@/models/Notification';
import mongoose from 'mongoose';

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    await connectDB();
    const bid = await Bid.findById(id)
      .populate('studentId', 'name studentId department capabilityTier skills bio')
      .populate('opportunityId', 'title budget deadline category requiredSkills estimatedHours')
      .populate('reviewedBy', 'name')
      .lean();

    if (!bid) return NextResponse.json({ error: 'Bid not found' }, { status: 404 });

    // Students can only see their own bids
    if (session.user.role === 'student' && bid.studentId._id.toString() !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ bid });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch bid' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    await connectDB();
    const body = await request.json();
    const { action, reviewNotes } = body;

    const bid = await Bid.findById(id)
      .populate('opportunityId')
      .populate('studentId', 'name');

    if (!bid) return NextResponse.json({ error: 'Bid not found' }, { status: 404 });

    // Student can only withdraw their own bid
    if (session.user.role === 'student') {
      if (bid.studentId._id.toString() !== session.user.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (action !== 'withdraw') {
        return NextResponse.json({ error: 'Students can only withdraw bids' }, { status: 403 });
      }
      if (!['pending', 'shortlisted'].includes(bid.status)) {
        return NextResponse.json({ error: 'Cannot withdraw this bid' }, { status: 400 });
      }
      bid.status = 'withdrawn';
      await bid.save();
      return NextResponse.json({ bid });
    }

    // Admin actions
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const previousStatus = bid.status;

    if (action === 'shortlist') {
      bid.status = 'shortlisted';
      bid.reviewedBy = session.user.id;
      bid.reviewedAt = new Date();
      bid.reviewNotes = reviewNotes;

      await Notification.create({
        userId: bid.studentId._id,
        title: 'Bid Shortlisted',
        message: `Your bid for "${bid.opportunityId.title}" has been shortlisted!`,
        type: 'bid',
        link: '/student/bids',
      });
    } else if (action === 'accept') {
      // Check available positions
      const opportunity = bid.opportunityId;
      if (opportunity.filledPositions >= opportunity.availablePositions) {
        return NextResponse.json({ error: 'No available positions for this opportunity' }, { status: 400 });
      }

      bid.status = 'accepted';
      bid.reviewedBy = session.user.id;
      bid.reviewedAt = new Date();
      bid.reviewNotes = reviewNotes;

      // Create project
      const project = await Project.create({
        opportunityId: opportunity._id,
        bidId: bid._id,
        studentId: bid.studentId._id,
        title: opportunity.title,
        agreedAmount: bid.proposedAmount,
        deadline: opportunity.deadline,
        status: 'allocated',
      });

      // Update filled positions
      await Opportunity.findByIdAndUpdate(opportunity._id, { $inc: { filledPositions: 1 } });

      // Notify student
      await Notification.create({
        userId: bid.studentId._id,
        title: 'Bid Accepted — Project Allocated!',
        message: `Congratulations! Your bid for "${opportunity.title}" was accepted. Project has been allocated.`,
        type: 'project',
        link: '/student/projects',
        metadata: { projectId: project._id },
      });
    } else if (action === 'reject') {
      bid.status = 'rejected';
      bid.reviewedBy = session.user.id;
      bid.reviewedAt = new Date();
      bid.reviewNotes = reviewNotes;

      await Notification.create({
        userId: bid.studentId._id,
        title: 'Bid Not Selected',
        message: `Your bid for "${bid.opportunityId.title}" was not selected this time.`,
        type: 'bid',
        link: '/student/bids',
      });
    }

    await bid.save();
    return NextResponse.json({ bid });
  } catch (error) {
    console.error('Bid update error:', error);
    return NextResponse.json({ error: 'Failed to update bid' }, { status: 500 });
  }
}
