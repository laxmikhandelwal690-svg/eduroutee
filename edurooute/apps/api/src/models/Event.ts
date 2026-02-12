import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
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
    enum: ['workshop', 'webinar', 'hackathon', 'contest', 'meetup', 'other'],
    default: 'workshop',
  },
  thumbnail: {
    type: String,
    default: '',
  },
  date: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
  },
  location: {
    type: String,
    default: '',
  },
  city: {
    type: String,
    default: '',
  },
  mode: {
    type: String,
    enum: ['online', 'offline', 'hybrid'],
    default: 'online',
  },
  organizer: {
    type: String,
    default: '',
  },
  registrationLink: {
    type: String,
    default: '',
  },
  price: {
    type: Number,
    default: 0,
  },
  maxParticipants: {
    type: Number,
    default: 0,
  },
  currentParticipants: {
    type: Number,
    default: 0,
  },
  isPublished: {
    type: Boolean,
    default: true,
  },
  tags: [String],
}, {
  timestamps: true,
});

export const Event = mongoose.model('Event', eventSchema);
