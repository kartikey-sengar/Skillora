import mongoose from 'mongoose';

const earningSchema = new mongoose.Schema(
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
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentDate: {
      type: Date,
      required: true,
    },
    paymentReference: {
      type: String,
      trim: true,
    },
    proofUrl: {
      type: String,
    },
    description: {
      type: String,
    },
    additionalNotes: {
      type: String,
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    verificationNotes: {
      type: String,
    },
    verifiedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

earningSchema.index({ studentId: 1 });
earningSchema.index({ verificationStatus: 1 });
earningSchema.index({ projectId: 1 });

const Earning = mongoose.models.Earning || mongoose.model('Earning', earningSchema);
export default Earning;
