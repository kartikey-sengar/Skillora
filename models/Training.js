import mongoose from 'mongoose';

const trainingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Training title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      required: true,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    duration: {
      type: Number, // in hours
      required: true,
      min: 1,
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      required: true,
    },
    completionCriteria: {
      type: String,
    },
    modules: [
      {
        title: String,
        description: String,
        duration: Number,
        order: Number,
      },
    ],
    targetTier: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    },
    status: {
      type: String,
      enum: ['active', 'draft', 'archived'],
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

trainingSchema.index({ status: 1 });
trainingSchema.index({ category: 1 });

const Training = mongoose.models.Training || mongoose.model('Training', trainingSchema);
export default Training;
