import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  logo: {
    type: String,
    default: '',
  },
  coverImage: {
    type: String,
    default: '',
  },
  website: {
    type: String,
    default: '',
  },
  industry: {
    type: String,
    default: '',
  },
  size: {
    type: String,
    default: '',
  },
  headquarters: {
    type: String,
    default: '',
  },
  cultureVideo: {
    type: String,
    default: '',
  },
  cultureDescription: {
    type: String,
    default: '',
  },
  hiringRoles: [{
    title: String,
    description: String,
    requirements: [String],
    applyLink: String,
  }],
  isHiring: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

export const Company = mongoose.model('Company', companySchema);
