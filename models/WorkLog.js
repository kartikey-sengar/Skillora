import mongoose from 'mongoose';

const workLogSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
    },
    date: {
      type: Date,
      required: true,
    },
    hours: {
      type: Number,
      required: true,
      min: 0.5,
      max: 12,
    },
    description: {
      type: String,
      required: true,
    },
    weekStart: {
      type: Date, // Monday of the week
      required: true,
    },
  },
  { timestamps: true }
);

workLogSchema.index({ studentId: 1, weekStart: 1 });
workLogSchema.index({ studentId: 1, date: 1 });

const WorkLog = mongoose.models.WorkLog || mongoose.model('WorkLog', workLogSchema);
export default WorkLog;
