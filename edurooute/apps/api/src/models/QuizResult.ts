import mongoose from 'mongoose';

const quizResultSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  assessment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assessment',
    required: true,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  passed: {
    type: Boolean,
    required: true,
  },
  answers: [{
    questionId: mongoose.Schema.Types.ObjectId,
    selectedAnswer: Number,
    correct: Boolean,
    points: Number,
    earnedPoints: Number,
  }],
  totalPoints: {
    type: Number,
    required: true,
  },
  earnedPoints: {
    type: Number,
    required: true,
  },
  timeTaken: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// Compound index for tracking attempts
quizResultSchema.index({ user: 1, assessment: 1 });

export const QuizResult = mongoose.model('QuizResult', quizResultSchema);
