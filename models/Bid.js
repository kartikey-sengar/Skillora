import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    opportunityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: true,
    },
    proposedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    proposal: {
      type: String,
      required: true,
    },
    estimatedDelivery: {
      type: Number, // days
      required: true,
    },
    relevantSkills: {
      type: [String],
      default: [],
    },
    additionalNotes: {
      type: String,
    },
    status: {
      type: String,
      enum: ['pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    reviewNotes: {
      type: String,
    },
  },
  { timestamps: true }
);

// Prevent duplicate active bids
bidSchema.index(
  { studentId: 1, opportunityId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['pending', 'shortlisted', 'accepted'] },
    },
  }
);
bidSchema.index({ opportunityId: 1 });
bidSchema.index({ studentId: 1 });
bidSchema.index({ status: 1 });

const Bid = mongoose.models.Bid || mongoose.model('Bid', bidSchema);
export default Bid;
