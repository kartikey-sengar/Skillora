import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Opportunity from '@/models/Opportunity';

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const opportunity = await Opportunity.findById(params.id)
      .populate('createdBy', 'name')
      .lean();

    if (!opportunity) return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 });

    return NextResponse.json({ opportunity });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch opportunity' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const body = await request.json();

    const updated = await Opportunity.findByIdAndUpdate(
      params.id,
      { $set: body },
      { new: true, runValidators: true }
    );

    return NextResponse.json({ opportunity: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update opportunity' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    await Opportunity.findByIdAndUpdate(params.id, { status: 'closed' });

    return NextResponse.json({ message: 'Opportunity closed' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to close opportunity' }, { status: 500 });
  }
}
