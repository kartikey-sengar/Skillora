import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Project from '@/models/Project';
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
    const skip = (page - 1) * limit;

    const query = {};
    if (session.user.role === 'student') query.studentId = session.user.id;
    if (status) query.status = status;

    const [projects, total] = await Promise.all([
      Project.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('studentId', 'name studentId')
        .populate('opportunityId', 'title budget category')
        .populate('bidId', 'proposedAmount')
        .lean(),
      Project.countDocuments(query),
    ]);

    return NextResponse.json({ projects, total, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}
