import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Earning from '@/models/Earning';
import Project from '@/models/Project';
import Bid from '@/models/Bid';

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'earnings';

    let csv = '';

    if (type === 'students') {
      const students = await User.find({ role: 'student' }).select('-passwordHash').lean();
      csv = 'Name,Email,Student ID,Department,Academic Year,Capability Tier,Status\n';
      csv += students
        .map((s) =>
          [
            `"${s.name || ''}"`,
            `"${s.email || ''}"`,
            `"${s.studentId || ''}"`,
            `"${s.department || ''}"`,
            `"${s.academicYear || ''}"`,
            `"${s.capabilityTier || ''}"`,
            `"${s.accountStatus || ''}"`,
          ].join(',')
        )
        .join('\n');
    } else if (type === 'projects') {
      const projects = await Project.find()
        .populate('studentId', 'name studentId')
        .lean();
      csv = 'Project Title,Student Name,Student ID,Agreed Amount,Status,Allocated At,Completed At\n';
      csv += projects
        .map((p) =>
          [
            `"${p.title || ''}"`,
            `"${p.studentId?.name || ''}"`,
            `"${p.studentId?.studentId || ''}"`,
            p.agreedAmount || 0,
            `"${p.status || ''}"`,
            p.allocatedAt ? new Date(p.allocatedAt).toISOString().split('T')[0] : '',
            p.completedAt ? new Date(p.completedAt).toISOString().split('T')[0] : '',
          ].join(',')
        )
        .join('\n');
    } else if (type === 'bids') {
      const bids = await Bid.find()
        .populate('studentId', 'name studentId')
        .populate('opportunityId', 'title')
        .lean();
      csv = 'Opportunity,Student Name,Student ID,Proposed Amount,Delivery Days,Status,Submitted At\n';
      csv += bids
        .map((b) =>
          [
            `"${b.opportunityId?.title || ''}"`,
            `"${b.studentId?.name || ''}"`,
            `"${b.studentId?.studentId || ''}"`,
            b.proposedAmount || 0,
            b.estimatedDelivery || 0,
            `"${b.status || ''}"`,
            b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : '',
          ].join(',')
        )
        .join('\n');
    } else {
      const earnings = await Earning.find()
        .populate('studentId', 'name studentId department')
        .populate('projectId', 'title')
        .lean();
      csv = 'Student Name,Student ID,Department,Project,Amount,Payment Date,Reference,Status\n';
      csv += earnings
        .map((e) =>
          [
            `"${e.studentId?.name || ''}"`,
            `"${e.studentId?.studentId || ''}"`,
            `"${e.studentId?.department || ''}"`,
            `"${e.projectId?.title || e.description || ''}"`,
            e.amount || 0,
            e.paymentDate ? new Date(e.paymentDate).toISOString().split('T')[0] : '',
            `"${e.paymentReference || ''}"`,
            `"${e.verificationStatus || ''}"`,
          ].join(',')
        )
        .join('\n');
    }

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="skillora-${type}-report.csv"`,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to export report' }, { status: 500 });
  }
}
