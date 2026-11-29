import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import WorkLog from '@/models/WorkLog';
import ProgrammeSetting from '@/models/ProgrammeSetting';
import { startOfWeek, endOfWeek, parseISO } from 'date-fns';

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const studentId = searchParams.get('studentId') || '';
    const weekStartParam = searchParams.get('weekStart') || '';
    const skip = (page - 1) * limit;

    const query = {};
    if (session.user.role === 'student') query.studentId = session.user.id;
    if (studentId && session.user.role === 'admin') query.studentId = studentId;
    if (weekStartParam) {
      const ws = parseISO(weekStartParam);
      query.weekStart = ws;
    }

    const [logs, total] = await Promise.all([
      WorkLog.find(query)
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .populate('studentId', 'name studentId')
        .populate('projectId', 'title')
        .lean(),
      WorkLog.countDocuments(query),
    ]);

    // Current week stats
    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    const weekQuery = {
      studentId: session.user.role === 'student' ? session.user.id : (studentId || undefined),
      date: { $gte: weekStart, $lte: weekEnd },
    };
    if (!weekQuery.studentId) delete weekQuery.studentId;

    const weeklyLogs = await WorkLog.find(weekQuery).lean();
    const weeklyHours = weeklyLogs.reduce((sum, l) => sum + l.hours, 0);

    const settings = await ProgrammeSetting.findOne().lean();
    const weeklyLimit = settings?.weeklyHourLimit || 15;

    return NextResponse.json({
      logs, total, totalPages: Math.ceil(total / limit),
      weeklyHours: Math.round(weeklyHours * 10) / 10,
      weeklyLimit,
      remainingHours: Math.max(0, weeklyLimit - weeklyHours),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch work logs' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const body = await request.json();
    const { projectId, date, hours, description } = body;

    if (!date || !hours || !description) {
      return NextResponse.json({ error: 'Date, hours, and description are required' }, { status: 400 });
    }

    const logDate = parseISO(date);
    const weekStart = startOfWeek(logDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(logDate, { weekStartsOn: 1 });

    // Get weekly limit
    const settings = await ProgrammeSetting.findOne().lean();
    const weeklyLimit = settings?.weeklyHourLimit || 15;

    // Calculate current week hours
    const weeklyLogs = await WorkLog.find({
      studentId: session.user.id,
      date: { $gte: weekStart, $lte: weekEnd },
    });
    const currentWeekHours = weeklyLogs.reduce((sum, l) => sum + l.hours, 0);

    if (currentWeekHours + parseFloat(hours) > weeklyLimit) {
      return NextResponse.json({
        error: `Adding ${hours} hours would exceed your weekly limit of ${weeklyLimit} hours. You have ${Math.round((weeklyLimit - currentWeekHours) * 10) / 10} hours remaining.`
      }, { status: 400 });
    }

    const log = await WorkLog.create({
      studentId: session.user.id,
      projectId: projectId || undefined,
      date: logDate,
      hours: parseFloat(hours),
      description,
      weekStart,
    });

    return NextResponse.json({ log }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to log work hours' }, { status: 500 });
  }
}
