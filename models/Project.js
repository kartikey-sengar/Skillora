import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    opportunityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: true,
    },
    bidId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bid',
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    agreedAmount: {
      type: Number,
      required: true,
    },
    deadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['allocated', 'in-progress', 'submitted-for-review', 'completed', 'cancelled'],
      default: 'allocated',
    },
    allocatedAt: {
      type: Date,
      default: Date.now,
    },
    completionDetails: {
      description: String,
      deliverableLinks: [String],
      submittedAt: Date,
    },
    reviewNotes: {
      type: String,
    },
    completedAt: {
      type: Date,
    },
    cancelledAt: {
      type: Date,
    },
    cancellationReason: {
      type: String,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

projectSchema.index({ studentId: 1 });
projectSchema.index({ opportunityId: 1 });
projectSchema.index({ status: 1 });

const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
export default Project;
