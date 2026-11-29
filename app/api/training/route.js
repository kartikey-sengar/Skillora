import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Training from '@/models/Training';
import TrainingProgress from '@/models/TrainingProgress';
import Notification from '@/models/Notification';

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
    if (session.user.role === 'student') {
      query.status = 'active';
    } else {
      if (status) query.status = status;
    }

    const [trainings, total] = await Promise.all([
      Training.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'name')
        .lean(),
      Training.countDocuments(query),
    ]);

    // For students, include their progress
    if (session.user.role === 'student') {
      const progressMap = await TrainingProgress.find({
        studentId: session.user.id,
        trainingId: { $in: trainings.map((t) => t._id) },
      }).lean();

      const progressByTraining = progressMap.reduce((acc, p) => {
        acc[p.trainingId.toString()] = p;
        return acc;
      }, {});

      const enriched = trainings.map((t) => ({
        ...t,
        progress: progressByTraining[t._id.toString()] || null,
      }));

      return NextResponse.json({ trainings: enriched, total, totalPages: Math.ceil(total / limit) });
    }

    return NextResponse.json({ trainings, total, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch trainings' }, { status: 500 });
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

    const training = await Training.create({
      ...body,
      createdBy: session.user.id,
    });

    return NextResponse.json({ training }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create training' }, { status: 500 });
  }
}
