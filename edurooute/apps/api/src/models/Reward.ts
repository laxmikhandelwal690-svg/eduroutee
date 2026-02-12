import mongoose from 'mongoose';

const rewardSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    enum: ['discount', 'certificate', 'badge', 'access', 'other'],
    default: 'discount',
  },
  discountPercent: {
    type: Number,
    default: 0,
  },
  partnerName: {
    type: String,
    default: '',
  },
  partnerLogo: {
    type: String,
    default: '',
  },
  code: {
    type: String,
    default: '',
  },
  image: {
    type: String,
    default: '',
  },
  pointsRequired: {
    type: Number,
    default: 0,
  },
  validUntil: {
    type: Date,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  claimedBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    claimedAt: {
      type: Date,
      default: Date.now,
    },
  }],
}, {
  timestamps: true,
});

export const Reward = mongoose.model('Reward', rewardSchema);
