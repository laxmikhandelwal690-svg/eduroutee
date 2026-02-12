import mongoose from 'mongoose';

const quizQuestionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  options: [String],
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
  },
  points: {
    type: Number,
    default: 1,
    min: 1,
  },
  explanation: {
    type: String,
    default: '',
  },
});

const assessmentSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  passingScore: {
    type: Number,
    default: 70,
    min: 0,
    max: 100,
  },
  timeLimit: {
    type: Number,
    default: 30,
    min: 0,
  },
  questions: [quizQuestionSchema],
  isWeekly: {
    type: Boolean,
    default: false,
  },
  weekNumber: {
    type: Number,
    default: null,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

export const Assessment = mongoose.model('Assessment', assessmentSchema);
