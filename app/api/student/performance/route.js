import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Bid from '@/models/Bid';
import Project from '@/models/Project';
import Earning from '@/models/Earning';
import WorkLog from '@/models/WorkLog';
import TrainingProgress from '@/models/TrainingProgress';
import Training from '@/models/Training';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const studentId = session.user.id;

    const [user, bids, projects, earnings, workLogs, progress, activeTrainings] = await Promise.all([
      User.findById(studentId).select('-passwordHash').lean(),
      Bid.find({ studentId }).sort({ createdAt: 1 }).lean(),
      Project.find({ studentId }).sort({ createdAt: 1 }).lean(),
      Earning.find({ studentId, verificationStatus: 'verified' }).sort({ createdAt: 1 }).lean(),
      WorkLog.find({ studentId }).lean(),
      TrainingProgress.find({ studentId }).lean(),
      Training.countDocuments({ status: 'active' }),
    ]);

    const completedTrainings = progress.filter((p) => p.status === 'completed');
    const totalVerifiedEarnings = earnings.reduce((sum, e) => sum + e.amount, 0);
    const totalHoursLogged = workLogs.reduce((sum, w) => sum + w.hours, 0);
    const acceptedBids = bids.filter((b) => b.status === 'accepted').length;
    const bidSuccessRate = bids.length > 0 ? Math.round((acceptedBids / bids.length) * 100) : 0;
    const completedProjects = projects.filter((p) => p.status === 'completed').length;

    const trainingCompletionPct =
      activeTrainings > 0
        ? Math.min(100, Math.round((completedTrainings.length / activeTrainings) * 100))
        : 0;

    // Journey milestones
    const journey = [
      {
        key: 'registered',
        label: 'Account Registered',
        completed: true,
        date: user?.createdAt || null,
      },
      {
        key: 'training',
        label: 'First Training Completed',
        completed: completedTrainings.length > 0,
        date: completedTrainings[0]?.completedAt || null,
      },
      {
        key: 'bid',
        label: 'First Bid Submitted',
        completed: bids.length > 0,
        date: bids[0]?.createdAt || null,
      },
      {
        key: 'project',
        label: 'First Project Allocated',
        completed: projects.length > 0,
        date: projects[0]?.allocatedAt || null,
      },
      {
        key: 'earning',
        label: 'First Verified Earning',
        completed: earnings.length > 0,
        date: earnings[0]?.verifiedAt || null,
      },
    ];

    return NextResponse.json({
      user,
      metrics: {
        totalVerifiedEarnings,
        totalBids: bids.length,
        acceptedBids,
        bidSuccessRate,
        totalProjects: projects.length,
        completedProjects,
        totalHoursLogged: Math.round(totalHoursLogged * 10) / 10,
        completedTrainings: completedTrainings.length,
        activeTrainings,
        trainingCompletionPct,
      },
      journey,
    });
  } catch (error) {
    console.error('Performance error:', error);
    return NextResponse.json({ error: 'Failed to load performance' }, { status: 500 });
  }
}
