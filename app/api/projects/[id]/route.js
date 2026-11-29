import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Project from '@/models/Project';
import Notification from '@/models/Notification';

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const project = await Project.findById(params.id)
      .populate('studentId', 'name studentId department capabilityTier')
      .populate('opportunityId', 'title budget category deadline requiredSkills description')
      .populate('bidId', 'proposedAmount proposal estimatedDelivery relevantSkills')
      .populate('reviewedBy', 'name')
      .lean();

    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

    if (session.user.role === 'student' && project.studentId._id.toString() !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ project });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const body = await request.json();
    const project = await Project.findById(params.id).populate('studentId', 'name');

    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

    // Student: submit for review
    if (session.user.role === 'student') {
      if (project.studentId._id.toString() !== session.user.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (body.action === 'submit') {
        project.status = 'submitted-for-review';
        project.completionDetails = {
          description: body.description,
          deliverableLinks: body.deliverableLinks || [],
          submittedAt: new Date(),
        };

        // Notify admin
        const admin = await require('@/models/User').default.findOne({ role: 'admin' });
        if (admin) {
          await Notification.create({
            userId: admin._id,
            title: 'Project Submitted for Review',
            message: `${project.studentId.name} submitted "${project.title}" for review.`,
            type: 'project',
            link: '/admin/projects',
          });
        }
      } else if (body.action === 'start') {
        project.status = 'in-progress';
      }
    } else if (session.user.role === 'admin') {
      // Admin: approve, request revision, or cancel
      if (body.action === 'complete') {
        project.status = 'completed';
        project.completedAt = new Date();
        project.reviewedBy = session.user.id;
        project.reviewNotes = body.reviewNotes;

        await Notification.create({
          userId: project.studentId._id,
          title: 'Project Completed',
          message: `Your project "${project.title}" has been marked as completed. Great work!`,
          type: 'project',
          link: '/student/projects',
        });
      } else if (body.action === 'revision') {
        project.status = 'in-progress';
        project.reviewNotes = body.reviewNotes;

        await Notification.create({
          userId: project.studentId._id,
          title: 'Project Revision Requested',
          message: `Revisions were requested for "${project.title}". Check the notes and resubmit.`,
          type: 'project',
          link: '/student/projects',
        });
      } else if (body.action === 'cancel') {
        project.status = 'cancelled';
        project.cancelledAt = new Date();
        project.cancellationReason = body.cancellationReason;
        project.reviewedBy = session.user.id;

        await Notification.create({
          userId: project.studentId._id,
          title: 'Project Cancelled',
          message: `Project "${project.title}" has been cancelled. Reason: ${body.cancellationReason}`,
          type: 'project',
          link: '/student/projects',
        });
      }
    }

    await project.save();
    return NextResponse.json({ project });
  } catch (error) {
    console.error('Project update error:', error);
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 });
  }
}
