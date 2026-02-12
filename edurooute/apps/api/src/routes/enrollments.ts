import { Router } from 'express';
import { Enrollment, Lesson, LessonProgress, Course } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// GET /api/enrollments - Get user's enrollments
router.get('/', authenticate, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user!.userId })
      .populate({
        path: 'course',
        select: 'title thumbnail category level durationHours teacher',
        populate: { path: 'teacher', select: 'name avatar' },
      })
      .sort({ enrolledAt: -1 })
      .lean();
    
    // Get lesson stats for each enrollment
    const enrollmentsWithStats = await Promise.all(
      enrollments.map(async (enrollment: any) => {
        const totalLessons = await Lesson.countDocuments({ course: enrollment.course._id });
        const completedLessons = await LessonProgress.countDocuments({
          user: req.user!.userId,
          lesson: { $in: await Lesson.find({ course: enrollment.course._id }).select('_id') },
          completed: true,
        });
        
        return {
          ...enrollment,
          totalLessons,
          completedLessons,
        };
      })
    );
    
    res.json(enrollmentsWithStats);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch enrollments' });
  }
});

// GET /api/enrollments/:courseId/progress - Get detailed progress
router.get('/:courseId/progress', authenticate, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      user: req.user!.userId,
      course: req.params.courseId,
    });
    
    if (!enrollment) {
      return res.status(404).json({ error: 'Not enrolled in this course' });
    }
    
    const lessons = await Lesson.find({ course: req.params.courseId })
      .sort({ orderIndex: 1 })
      .select('_id title durationMinutes orderIndex')
      .lean();
    
    const lessonIds = lessons.map(l => l._id);
    
    const progress = await LessonProgress.find({
      user: req.user!.userId,
      lesson: { $in: lessonIds },
    }).lean();
    
    const lessonsWithProgress = lessons.map(lesson => {
      const lessonProgress = progress.find(p => p.lesson.toString() === lesson._id.toString());
      return {
        ...lesson,
        completed: lessonProgress?.        watchTime: lessonProgresscompleted || false,
?.watchTime || 0,
        completedAt: lessonProgress?.completedAt || null,
      };
    });
    
    res.json({
      enrollment,
      lessons: lessonsWithProgress,
      totalLessons: lessons.length,
      completedLessons: progress.filter(p => p.completed).length,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch progress' });
  }
});

// POST /api/enrollments/:lessonId/complete - Mark lesson complete
router.post('/:lessonId/complete', authenticate, async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);
    
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    
    // Check enrollment
    const enrollment = await Enrollment.findOne({
      user: req.user!.userId,
      course: lesson.course,
    });
    
    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }
    
    // Upsert progress
    const progress = await LessonProgress.findOneAndUpdate(
      { user: req.user!.userId, lesson: lesson._id },
      {
        completed: true,
        completedAt: new Date(),
        watchTime: req.body.watchTime || 0,
      },
      { upsert: true, new: true }
    );
    
    // Update course progress
    const totalLessons = await Lesson.countDocuments({ course: lesson.course });
    const completedLessons = await LessonProgress.countDocuments({
      user: req.user!.userId,
      lesson: { $in: await Lesson.find({ course: lesson.course }).select('_id') },
      completed: true,
    });
    
    const progressPercent = (completedLessons / totalLessons) * 100;
    enrollment.progress = progressPercent;
    
    if (progressPercent === 100) {
      enrollment.completedAt = new Date();
    }
    
    await enrollment.save();
    
    res.json({
      message: 'Progress updated',
      progress: progressPercent,
      completedLessons,
      totalLessons,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

// POST /api/enrollments/:lessonId/watch - Update watch time
router.post('/:lessonId/watch', authenticate, async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);
    
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    
    const enrollment = await Enrollment.findOne({
      user: req.user!.userId,
      course: lesson.course,
    });
    
    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled' });
    }
    
    const { watchTime } = req.body;
    
    await LessonProgress.findOneAndUpdate(
      { user: req.user!.userId, lesson: lesson._id },
      { watchTime: watchTime || 0 },
      { upsert: true }
    );
    
    res.json({ message: 'Watch time updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update watch time' });
  }
});

export default router;
