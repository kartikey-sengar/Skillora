import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Notification from '@/models/Notification';

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { id } = await params;

    // Students can only view their own profile
    if (session.user.role === 'student' && session.user.id !== id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const user = await User.findById(id).select('-passwordHash').lean();
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { id } = await params;
    const body = await request.json();

    // Students can only edit their own profile
    if (session.user.role === 'student' && session.user.id !== id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Students cannot change their own role or status
    if (session.user.role === 'student') {
      delete body.role;
      delete body.accountStatus;
      delete body.capabilityTier;
      delete body.passwordHash;
    }

    // Admin can change status and tier
    if (session.user.role === 'admin' && body.accountStatus) {
      const user = await User.findById(id);
      if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
      const prevStatus = user.accountStatus;

      if (body.accountStatus === 'active' && prevStatus === 'pending') {
        // Send approval notification
        await Notification.create({
          userId: id,
          title: 'Account Approved',
          message: 'Your SKILLORA account has been approved. You can now log in.',
          type: 'account',
        });
      } else if (body.accountStatus === 'rejected') {
        await Notification.create({
          userId: id,
          title: 'Account Registration Update',
          message: 'Your registration was not approved. Please contact your programme coordinator.',
          type: 'account',
        });
      }
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error('Student update error:', error);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}
