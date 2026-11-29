import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Opportunity from '@/models/Opportunity';
import Bid from '@/models/Bid';
import Project from '@/models/Project';
import Earning from '@/models/Earning';
import TrainingProgress from '@/models/TrainingProgress';

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '6months';

    const monthsBack = period === '1year' ? 12 : period === '3months' ? 3 : 6;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - monthsBack);

    const [
      totalStudents,
      activeStudents,
      totalOpportunities,
      totalBids,
      acceptedBids,
      totalProjects,
      completedProjects,
      monthlyEarnings,
      tierDistribution,
      trainingStats,
      departmentStats,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', accountStatus: 'active' }),
      Opportunity.countDocuments(),
      Bid.countDocuments(),
      Bid.countDocuments({ status: 'accepted' }),
      Project.countDocuments(),
      Project.countDocuments({ status: 'completed' }),
      Earning.aggregate([
        { $match: { verificationStatus: 'verified', createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      User.aggregate([
        { $match: { role: 'student' } },
        { $group: { _id: '$capabilityTier', count: { $sum: 1 } } },
      ]),
      TrainingProgress.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $match: { role: 'student', accountStatus: 'active' } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
    ]);

    const totalVerifiedEarnings = await Earning.aggregate([
      { $match: { verificationStatus: 'verified' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    return NextResponse.json({
      overview: {
        totalStudents,
        activeStudents,
        totalOpportunities,
        totalBids,
        acceptedBids,
        totalProjects,
        completedProjects,
        totalVerifiedEarnings: totalVerifiedEarnings[0]?.total || 0,
        bidSuccessRate: totalBids > 0 ? Math.round((acceptedBids / totalBids) * 100) : 0,
        averageEarningsPerStudent: activeStudents > 0
          ? Math.round((totalVerifiedEarnings[0]?.total || 0) / activeStudents)
          : 0,
      },
      monthlyEarnings,
      tierDistribution,
      trainingStats,
      departmentStats,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
