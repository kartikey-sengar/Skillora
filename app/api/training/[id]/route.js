import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Training from '@/models/Training';
import TrainingProgress from '@/models/TrainingProgress';
import Notification from '@/models/Notification';
import User from '@/models/User';

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { id } = await params;
    const training = await Training.findById(id).populate('createdBy', 'name').lean();
    if (!training) return NextResponse.json({ error: 'Training not found' }, { status: 404 });

    let progress = null;
    if (session.user.role === 'student') {
      progress = await TrainingProgress.findOne({
        studentId: session.user.id,
        trainingId: id,
      }).lean();
    }

    return NextResponse.json({ training, progress });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch training' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { id } = await params;
    const body = await request.json();

    // Student updating their own module progress
    if (session.user.role === 'student') {
      const training = await Training.findById(id);
      if (!training || training.status !== 'active') {
        return NextResponse.json({ error: 'Training not available' }, { status: 404 });
      }

      const totalModules = training.modules?.length || 1;
      const completedModules = Array.isArray(body.completedModules) ? body.completedModules : [];
      const completionPercentage = Math.min(
        100,
        Math.round((completedModules.length / totalModules) * 100)
      );
      const status =
        completionPercentage === 100
          ? 'completed'
          : completionPercentage > 0
          ? 'in-progress'
          : 'not-started';

      const progress = await TrainingProgress.findOneAndUpdate(
        { studentId: session.user.id, trainingId: id },
        {
          $set: {
            completedModules,
            completionPercentage,
            status,
            ...(status === 'completed' ? { completedAt: new Date() } : {}),
          },
        },
        { upsert: true, new: true }
      );

      if (status === 'completed') {
        const admin = await User.findOne({ role: 'admin' }).select('_id');
        if (admin) {
          await Notification.create({
            userId: admin._id,
            title: 'Training Completed',
            message: `${session.user.name} completed "${training.title}".`,
            type: 'training',
            link: '/admin/capabilities',
          });
        }
      }

      return NextResponse.json({ progress });
    }

    // Admin updating training details
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const updated = await Training.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );
    return NextResponse.json({ training: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update training' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const { id } = await params;
    await Training.findByIdAndUpdate(id, { status: 'archived' });
    return NextResponse.json({ message: 'Training archived' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to archive training' }, { status: 500 });
  }
}
