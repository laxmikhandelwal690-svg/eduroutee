import mongoose from 'mongoose';

const roadmapModuleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  orderIndex: {
    type: Number,
    default: 0,
  },
  tasks: [{
    title: String,
    description: String,
    videoUrl: String,
    resources: [{
      title: String,
      url: String,
      type: {
        type: String,
        enum: ['video', 'article', 'course', 'project'],
        default: 'article',
      },
    }],
    estimatedHours: Number,
  }],
});

const roadmapSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  role: {
    type: String,
    required: true,
    unique: true,
  },
  thumbnail: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    default: '',
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  },
  estimatedHours: {
    type: Number,
    default: 0,
  },
  modules: [roadmapModuleSchema],
  skills: [String],
  isPublished: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

export const Roadmap = mongoose.model('Roadmap', roadmapSchema);
