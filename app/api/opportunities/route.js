import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Opportunity from '@/models/Opportunity';
import User from '@/models/User';
import { CAPABILITY_TIER_ORDER } from '@/lib/constants';

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    const minTier = searchParams.get('minTier') || '';
    const sortBy = searchParams.get('sortBy') || 'newest';

    const query = {};

    // Students only see open opportunities they are eligible for
    if (session.user.role === 'student') {
      query.status = 'open';
      const user = await User.findById(session.user.id).select('capabilityTier');
      const tierIdx = CAPABILITY_TIER_ORDER.indexOf(user?.capabilityTier || 'beginner');
      query.minimumTier = { $in: CAPABILITY_TIER_ORDER.slice(0, tierIdx + 1) };
    } else {
      if (status) query.status = status;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) query.category = category;
    if (minTier && session.user.role === 'admin') query.minimumTier = minTier;

    const sortOptions = {
      newest: { createdAt: -1 },
      deadline: { deadline: 1 },
      budget: { 'budget.max': -1 },
    };

    const sort = sortOptions[sortBy] || { createdAt: -1 };
    const skip = (page - 1) * limit;

    const [opportunities, total] = await Promise.all([
      Opportunity.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'name')
        .lean(),
      Opportunity.countDocuments(query),
    ]);

    return NextResponse.json({
      opportunities,
      total,
      totalPages: Math.ceil(total / limit),
      page,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch opportunities' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const body = await request.json();

    const opportunity = await Opportunity.create({
      ...body,
      createdBy: session.user.id,
    });

    return NextResponse.json({ opportunity }, { status: 201 });
  } catch (error) {
    console.error('Create opportunity error:', error);
    return NextResponse.json({ error: 'Failed to create opportunity' }, { status: 500 });
  }
}
