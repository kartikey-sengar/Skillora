import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import ProgrammeSetting from '@/models/ProgrammeSetting';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    let settings = await ProgrammeSetting.findOne().lean();
    if (!settings) {
      settings = await ProgrammeSetting.create({});
    }

    return NextResponse.json({ settings });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const body = await request.json();

    let settings = await ProgrammeSetting.findOne();
    if (!settings) {
      settings = new ProgrammeSetting(body);
    } else {
      Object.assign(settings, body);
    }
    await settings.save();

    return NextResponse.json({ settings });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
