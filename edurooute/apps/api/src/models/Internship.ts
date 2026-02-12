import mongoose from 'mongoose';

const internshipSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
  },
  companyName: {
    type: String,
    default: '',
  },
  location: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    enum: ['remote', 'onsite', 'hybrid'],
    default: 'onsite',
  },
  duration: {
    type: String,
    default: '',
  },
  stipend: {
    type: String,
    default: '',
  },
  skills: [String],
  requiredLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'pro', 'all'],
    default: 'all',
  },
  applicants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['pending', 'reviewing', 'accepted', 'rejected'],
      default: 'pending',
    },
    resume: String,
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  deadline: {
    type: Date,
  },
}, {
  timestamps: true,
});

export const Internship = mongoose.model('Internship', internshipSchema);
