import mongoose from 'mongoose';

const academicEventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    eventType: {
      type: String,
      enum: ['examination', 'internal-exam', 'practical-exam', 'academic-break', 'restricted'],
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    description: {
      type: String,
    },
    restrictAllocations: {
      type: Boolean,
      default: false,
    },
    restrictNewWork: {
      type: Boolean,
      default: false,
    },
    affectedDepartments: {
      type: [String],
      default: [], // empty means all departments
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

academicEventSchema.index({ startDate: 1, endDate: 1 });

const AcademicEvent =
  mongoose.models.AcademicEvent || mongoose.model('AcademicEvent', academicEventSchema);
export default AcademicEvent;
