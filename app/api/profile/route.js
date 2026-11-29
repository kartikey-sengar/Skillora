import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const user = await User.findById(session.user.id).select('-passwordHash').lean();
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const body = await request.json();

    // Handle password change
    if (body.currentPassword && body.newPassword) {
      if (body.newPassword.length < 8) {
        return NextResponse.json({ error: 'New password must be at least 8 characters' }, { status: 400 });
      }
      const userWithPass = await User.findById(session.user.id).select('+passwordHash');
      const isValid = await bcrypt.compare(body.currentPassword, userWithPass.passwordHash);
      if (!isValid) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
      }
      userWithPass.passwordHash = await bcrypt.hash(body.newPassword, 12);
      await userWithPass.save();
      return NextResponse.json({ message: 'Password updated successfully' });
    }

    // Permitted profile fields only
    const allowedFields = {};
    if (body.name !== undefined) allowedFields.name = body.name;
    if (body.bio !== undefined) allowedFields.bio = body.bio;
    if (body.phone !== undefined) allowedFields.phone = body.phone;
    if (body.skills !== undefined) allowedFields.skills = body.skills;
    if (body.notificationPreferences !== undefined) {
      allowedFields.notificationPreferences = body.notificationPreferences;
    }

    const updated = await User.findByIdAndUpdate(
      session.user.id,
      { $set: allowedFields },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    return NextResponse.json({ user: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
