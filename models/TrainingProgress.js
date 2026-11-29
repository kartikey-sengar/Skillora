import mongoose from 'mongoose';

const trainingProgressSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    trainingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Training',
      required: true,
    },
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    completedModules: {
      type: [Number],
      default: [],
    },
    status: {
      type: String,
      enum: ['not-started', 'in-progress', 'completed'],
      default: 'not-started',
    },
    completedAt: {
      type: Date,
    },
    notes: {
      type: String,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

trainingProgressSchema.index({ studentId: 1, trainingId: 1 }, { unique: true });
trainingProgressSchema.index({ studentId: 1 });
trainingProgressSchema.index({ status: 1 });

const TrainingProgress =
  mongoose.models.TrainingProgress ||
  mongoose.model('TrainingProgress', trainingProgressSchema);
export default TrainingProgress;
