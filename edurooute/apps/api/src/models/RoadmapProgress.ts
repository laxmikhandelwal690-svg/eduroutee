import mongoose from 'mongoose';

const roadmapProgressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  roadmap: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Roadmap',
    required: true,
  },
  currentLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'pro'],
    default: 'beginner',
  },
  completedModules: [{
    moduleId: mongoose.Schema.Types.ObjectId,
    completedAt: Date,
    tasks: [{
      taskIndex: Number,
      completed: Boolean,
      completedAt: Date,
    }],
  }],
  totalTasksCompleted: {
    type: Number,
    default: 0,
  },
  pointsEarned: {
    type: Number,
    default: 0,
  },
  startedAt: {
    type: Date,
    default: Date.now,
  },
  lastActivityAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

// Compound index
roadmapProgressSchema.index({ user: 1, roadmap: 1 }, { unique: true });

export const RoadmapProgress = mongoose.model('RoadmapProgress', roadmapProgressSchema);
