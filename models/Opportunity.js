import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    minimumTier: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'beginner',
    },
    budget: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      currency: { type: String, default: 'INR' },
    },
    deadline: {
      type: Date,
      required: true,
    },
    expectedDelivery: {
      type: Number, // days
    },
    estimatedHours: {
      type: Number,
    },
    availablePositions: {
      type: Number,
      default: 1,
      min: 1,
    },
    filledPositions: {
      type: Number,
      default: 0,
    },
    clientName: {
      type: String,
      trim: true,
    },
    clientInfo: {
      type: String,
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'draft', 'filled'],
      default: 'draft',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

opportunitySchema.index({ status: 1 });
opportunitySchema.index({ category: 1 });
opportunitySchema.index({ minimumTier: 1 });
opportunitySchema.index({ deadline: 1 });

const Opportunity =
  mongoose.models.Opportunity || mongoose.model('Opportunity', opportunitySchema);
export default Opportunity;
