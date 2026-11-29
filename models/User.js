import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    studentId: {
      type: String,
      sparse: true,
      unique: true,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
    },
    academicYear: {
      type: String,
    },
    skills: {
      type: [String],
      default: [],
    },
    capabilityTier: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'beginner',
    },
    accountStatus: {
      type: String,
      enum: ['pending', 'active', 'suspended', 'rejected'],
      default: 'pending',
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    phone: {
      type: String,
      trim: true,
    },
    avatar: {
      type: String,
    },
    notificationPreferences: {
      bids: { type: Boolean, default: true },
      projects: { type: Boolean, default: true },
      earnings: { type: Boolean, default: true },
      opportunities: { type: Boolean, default: true },
      academic: { type: Boolean, default: true },
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ email: 1 });
userSchema.index({ studentId: 1 });
userSchema.index({ role: 1 });
userSchema.index({ accountStatus: 1 });
userSchema.index({ department: 1 });
userSchema.index({ capabilityTier: 1 });

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
