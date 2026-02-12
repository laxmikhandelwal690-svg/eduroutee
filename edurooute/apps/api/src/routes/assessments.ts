import { Router } from 'express';
import { Assessment, QuizResult, Enrollment, Course } from '../models/index.js';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const createAssessmentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  passingScore: z.number().min(0).max(100).optional(),
  timeLimit: z.number().min(0).optional(),
  questions: z.array(z.object({
    question: z.string().min(1),
    options: z.array(z.string().min(1)).min(2),
    correctAnswer: z.number(),
    points: z.number().optional(),
    explanation: z.string().optional(),
  })).optional(),
});

// GET /api/assessments - Get all assessments for user's courses
router.get('/', authenticate, async (req, res) => {
  try {
    // Get user's enrolled courses
    const enrollments = await Enrollment.find({ user: req.user!.userId }).select('course');
    const courseIds = enrollments.map(e => e.course);
    
    const assessments = await Assessment.find({
      course: { $in: courseIds },
    })
      .populate('course', 'title')
      .lean();
    
    // Get latest attempt for each assessment
    const assessmentsWithAttempts = await Promise.all(
      assessments.map(async (assessment: any) => {
        const lastAttempt = await QuizResult.findOne({
          user: req.user!.userId,
          assessment: assessment._id,
        }).sort({ createdAt: -1 }).lean();
        
        return {
          ...assessment,
          lastScore: lastAttempt?.score || null,
          passed: lastAttempt?.passed || null,
          attempts: await QuizResult.countDocuments({
            user: req.user!.userId,
            assessment: assessment._id,
          }),
        };
      })
    );
    
    res.json(assessmentsWithAttempts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch assessments' });
  }
});

// GET /api/assessments/:id - Get assessment details
router.get('/:id', authenticate, async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id)
      .populate('course', 'title teacher')
      .lean();
    
    if (!assessment) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    
    // Check enrollment
    const enrollment = await Enrollment.findOne({
      user: req.user!.userId,
      course: assessment.course._id,
    });
    
    if (!enrollment) {
      return res.status(403).json({ error: 'You must be enrolled to take this assessment' });
    }
    
    // Get user's attempts
    const attempts = await QuizResult.find({
      user: req.user!.userId,
      assessment: assessment._id,
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    
    // Return questions without correct answers if not submitted
    const showAnswers = attempts.length > 0;
    
    res.json({
      ...assessment,
      questions: assessment.questions.map(q => ({
        _id: q._id,
        question: q.question,
        options: q.options,
        points: q.points,
        ...(showAnswers && { correctAnswer: q.correctAnswer, explanation: q.explanation }),
      })),
      attempts,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch assessment' });
  }
});

// POST /api/assessments/:id/submit - Submit quiz
router.post('/:id/submit', authenticate, async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    
    if (!assessment) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    
    // Check enrollment
    const enrollment = await Enrollment.findOne({
      user: req.user!.userId,
      course: assessment.course,
    });
    
    if (!enrollment) {
      return res.status(403).json({ error: 'You must be enrolled to submit this assessment' });
    }
    
    const { answers, timeTaken } = req.body;
    
    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({ error: 'Answers are required' });
    }
    
    // Calculate score
    let totalPoints = 0;
    let earnedPoints = 0;
    const gradedAnswers = [];
    
    for (const question of assessment.questions) {
      totalPoints += question.points || 1;
      const userAnswer = answers[question._id.toString()];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) {
        earnedPoints += question.points || 1;
      }
      
      gradedAnswers.push({
        questionId: question._id,
        selectedAnswer: userAnswer,
        correct: isCorrect,
        points: question.points || 1,
        earnedPoints: isCorrect ? (question.points || 1) : 0,
      });
    }
    
    const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
    const passed = score >= assessment.passingScore;
    
    // Save result
    const result = new QuizResult({
      user: req.user!.userId,
      assessment: assessment._id,
      score,
      passed,
      answers: gradedAnswers,
      totalPoints,
      earnedPoints,
      timeTaken: timeTaken || 0,
    });
    
    await result.save();
    
    res.status(201).json({
      score,
      passed,
      passingScore: assessment.passingScore,
      totalPoints,
      earnedPoints,
      gradedAnswers: gradedAnswers.map(a => ({
        questionId: a.questionId,
        correct: a.correct,
        earnedPoints: a.earnedPoints,
      })),
      questions: assessment.questions.map(q => ({
        _id: q._id,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      })),
    });
  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ error: 'Failed to submit assessment' });
  }
});

// POST /api/courses/:courseId/assessments - Create assessment (teacher)
router.post('/course/:courseId', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    if (req.user!.role !== 'admin' && course.teacher.toString() !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const data = createAssessmentSchema.parse(req.body);
    
    const assessment = new Assessment({
      ...data,
      course: course._id,
    });
    
    await assessment.save();
    
    res.status(201).json(assessment);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: 'Failed to create assessment' });
  }
});

// PUT /api/assessments/:id - Update assessment (teacher)
router.put('/:id', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    
    if (!assessment) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    
    const course = await Course.findById(assessment.course);
    
    if (req.user!.role !== 'admin' && course!.teacher.toString() !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const data = createAssessmentSchema.partial().parse(req.body);
    Object.assign(assessment, data);
    await assessment.save();
    
    res.json(assessment);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: 'Failed to update assessment' });
  }
});

// DELETE /api/assessments/:id - Delete assessment (teacher)
router.delete('/:id', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    
    if (!assessment) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    
    const course = await Course.findById(assessment.course);
    
    if (req.user!.role !== 'admin' && course!.teacher.toString() !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    await Assessment.findByIdAndDelete(req.params.id);
    await QuizResult.deleteMany({ assessment: req.params.id });
    
    res.json({ message: 'Assessment deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete assessment' });
  }
});

export default router;
