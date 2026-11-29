import mongoose from 'mongoose';

const programmeSettingSchema = new mongoose.Schema(
  {
    institutionName: {
      type: String,
      default: 'SKILLORA Institution',
    },
    weeklyHourLimit: {
      type: Number,
      default: 15,
    },
    registrationRequiresApproval: {
      type: Boolean,
      default: true,
    },
    capabilityTierRules: {
      beginner: { minTrainings: { type: Number, default: 0 }, minEarnings: { type: Number, default: 0 } },
      intermediate: { minTrainings: { type: Number, default: 2 }, minEarnings: { type: Number, default: 5000 } },
      advanced: { minTrainings: { type: Number, default: 5 }, minEarnings: { type: Number, default: 25000 } },
      expert: { minTrainings: { type: Number, default: 10 }, minEarnings: { type: Number, default: 100000 } },
    },
    programmeSettings: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

const ProgrammeSetting =
  mongoose.models.ProgrammeSetting ||
  mongoose.model('ProgrammeSetting', programmeSettingSchema);
export default ProgrammeSetting;
