import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Bid from '@/models/Bid';
import Project from '@/models/Project';
import Earning from '@/models/Earning';
import WorkLog from '@/models/WorkLog';
import Opportunity from '@/models/Opportunity';
import Notification from '@/models/Notification';
import { startOfWeek, endOfWeek } from 'date-fns';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    if (session.user.role === 'admin') {
      // Admin dashboard data
      const [
        totalStudents, activeStudents, pendingApprovals,
        openOpportunities, pendingBids, activeProjects,
        verifiedEarnings, pendingEarnings,
      ] = await Promise.all([
        User.countDocuments({ role: 'student' }),
        User.countDocuments({ role: 'student', accountStatus: 'active' }),
        User.countDocuments({ role: 'student', accountStatus: 'pending' }),
        Opportunity.countDocuments({ status: 'open' }),
        Bid.countDocuments({ status: 'pending' }),
        Project.countDocuments({ status: { $in: ['allocated', 'in-progress'] } }),
        Earning.aggregate([
          { $match: { verificationStatus: 'verified' } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        Earning.countDocuments({ verificationStatus: 'pending' }),
      ]);

      // Monthly earnings for chart (last 6 months)
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const monthlyEarnings = await Earning.aggregate([
        { $match: { verificationStatus: 'verified', createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]);

      // Capability distribution
      const tierDist = await User.aggregate([
        { $match: { role: 'student', accountStatus: 'active' } },
        { $group: { _id: '$capabilityTier', count: { $sum: 1 } } },
      ]);

      // Recent students pending
      const pendingStudents = await User.find({ accountStatus: 'pending' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name email studentId department academicYear createdAt');

      // Recent bid approvals needed
      const pendingBidList = await Bid.find({ status: 'pending' })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('studentId', 'name studentId')
        .populate('opportunityId', 'title budget');

      return NextResponse.json({
        stats: {
          totalStudents,
          activeStudents,
          pendingApprovals,
          openOpportunities,
          pendingBids,
          activeProjects,
          totalVerifiedEarnings: verifiedEarnings[0]?.total || 0,
          pendingEarnings,
        },
        monthlyEarnings,
        tierDist,
        pendingStudents,
        pendingBidList,
      });
    } else {
      // Student dashboard data
      const studentId = session.user.id;

      const now = new Date();
      const weekStart = startOfWeek(now, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

      const [
        projects, bids, earningsData, weeklyLogs,
        recentNotifications,
      ] = await Promise.all([
        Project.find({ studentId })
          .populate('opportunityId', 'title budget deadline')
          .sort({ createdAt: -1 }),
        Bid.find({ studentId })
          .populate('opportunityId', 'title budget deadline status')
          .sort({ createdAt: -1 }),
        Earning.aggregate([
          { $match: { studentId: new mongoose.Types.ObjectId(studentId) } },
          { $group: { _id: '$verificationStatus', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        ]),
        WorkLog.find({ studentId, date: { $gte: weekStart, $lte: weekEnd } }),
        Notification.find({ userId: studentId }).sort({ createdAt: -1 }).limit(5),
      ]);

      const verifiedAmount = earningsData.find((e) => e._id === 'verified')?.total || 0;
      const activeProjects = projects.filter((p) => ['allocated', 'in-progress'].includes(p.status));
      const pendingBids = bids.filter((b) => b.status === 'pending');
      const weeklyHours = weeklyLogs.reduce((sum, l) => sum + l.hours, 0);

      // Open opportunities the student can apply to
      const user = await User.findById(studentId).select('capabilityTier skills');
      const tierOrder = ['beginner', 'intermediate', 'advanced', 'expert'];
      const userTierIdx = tierOrder.indexOf(user?.capabilityTier || 'beginner');

      const recommendedOpportunities = await Opportunity.find({
        status: 'open',
        minimumTier: { $in: tierOrder.slice(0, userTierIdx + 1) },
      })
        .sort({ createdAt: -1 })
        .limit(4);

      // Monthly earnings for chart
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const monthlyEarnings = await Earning.aggregate([
        {
          $match: {
            studentId: new mongoose.Types.ObjectId(studentId),
            verificationStatus: 'verified',
            createdAt: { $gte: sixMonthsAgo },
          },
        },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            total: { $sum: '$amount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]);

      return NextResponse.json({
        stats: {
          verifiedEarnings: verifiedAmount,
          activeProjects: activeProjects.length,
          pendingBids: pendingBids.length,
          weeklyHours: Math.round(weeklyHours * 10) / 10,
        },
        recentProjects: projects.slice(0, 3),
        recentBids: bids.slice(0, 3),
        recommendedOpportunities,
        monthlyEarnings,
        recentNotifications,
        user,
      });
    }
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ error: 'Failed to load dashboard' }, { status: 500 });
  }
}
