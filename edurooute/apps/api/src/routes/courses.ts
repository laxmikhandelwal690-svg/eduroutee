import { Router } from 'express';
import { Course, Lesson, Enrollment, Review, User } from '../models/index.js';
import { authenticate, optionalAuth, requireRole, AuthRequest } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const createCourseSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  category: z.string().optional(),
  level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  price: z.number().min(0).optional(),
  durationHours: z.number().optional(),
  tags: z.array(z.string()).optional(),
  requirements: z.array(z.string()).optional(),
  outcomes: z.array(z.string()).optional(),
});

const createLessonSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
  videoUrl: z.string().optional(),
  durationMinutes: z.number().optional(),
  resources: z.array(z.object({
    title: z.string(),
    url: z.string(),
    type: z.enum(['pdf', 'link', 'code', 'other']).optional(),
  })).optional(),
});

// GET /api/courses - List all published courses
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { category, level, search, teacher_id, page = 1, limit = 20 } = req.query;
    
    const query: any = { isPublished: true };
    
    if (category) query.category = category;
    if (level) query.level = level;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (teacher_id) query.teacher = teacher_id;
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const [courses, total] = await Promise.all([
      Course.find(query)
        .populate('teacher', 'name avatar bio')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Course.countDocuments(query),
    ]);
    
    // Get enrollment counts and ratings for each course
    const coursesWithStats = await Promise.all(courses.map(async (course: any) => {
      const [enrollmentCount, avgRating, reviewCount] = await Promise.all([
        Enrollment.countDocuments({ course: course._id }),
        Review.aggregate([
          { $match: { course: course._id } },
          { $group: { _id: null, avg: { $avg: '$rating' } } },
        ]),
        Review.countDocuments({ course: course._id }),
      ]);
      
      return {
        ...course,
        enrollmentCount,
        avgRating: avgRating[0]?.avg || 0,
        reviewCount,
      };
    }));
    
    res.json({
      courses: coursesWithStats,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    console.error('Error fetching courses:', err);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

// GET /api/courses/categories - Get all categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Course.distinct('category', { isPublished: true });
    res.json(categories.filter(Boolean));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET /api/courses/:id - Get single course
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'name avatar bio')
      .lean();
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    // Get lessons
    const lessons = await Lesson.find({ course: course._id })
      .sort({ orderIndex: 1 })
      .lean();
    
    // Get reviews
    const reviews = await Review.find({ course: course._id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    
    // Get stats
    const [enrollmentCount, avgRating, reviewCount] = await Promise.all([
      Enrollment.countDocuments({ course: course._id }),
      Review.aggregate([
        { $match: { course: course._id } },
        { $group: { _id: null, avg: { $avg: '$rating' } } },
      ]),
      Review.countDocuments({ course: course._id }),
    ]);
    
    // Check if user is enrolled
    let enrollment = null;
    if (req.user) {
      enrollment = await Enrollment.findOne({
        user: req.user.userId,
        course: course._id,
      }).lean();
    }
    
    res.json({
      ...course,
      lessons,
      reviews,
      enrollmentCount,
      avgRating: avgRating[0]?.avg || 0,
      reviewCount,
      enrollment,
    });
  } catch (err) {
    console.error('Error fetching course:', err);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
});

// POST /api/courses - Create course (teacher)
router.post('/', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const data = createCourseSchema.parse(req.body);
    
    const course = new Course({
      ...data,
      teacher: req.user!.userId,
      isPublished: false,
    });
    
    await course.save();
    await course.populate('teacher', 'name avatar bio');
    
    res.status(201).json(course);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    console.error('Error creating course:', err);
    res.status(500).json({ error: 'Failed to create course' });
  }
});

// PUT /api/courses/:id - Update course
router.put('/:id', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    if (req.user!.role !== 'admin' && course.teacher.toString() !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized to update this course' });
    }
    
    const data = createCourseSchema.partial().parse(req.body);
    
    Object.assign(course, data);
    await course.save();
    await course.populate('teacher', 'name avatar bio');
    
    res.json(course);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: 'Failed to update course' });
  }
});

// DELETE /api/courses/:id - Delete course
router.delete('/:id', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    if (req.user!.role !== 'admin' && course.teacher.toString() !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this course' });
    }
    
    await Course.findByIdAndDelete(req.params.id);
    await Lesson.deleteMany({ course: req.params.id });
    
    res.json({ message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

// POST /api/courses/:id/lessons - Add lesson
router.post('/:id/lessons', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    if (req.user!.role !== 'admin' && course.teacher.toString() !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const data = createLessonSchema.parse(req.body);
    
    // Get max order index
    const maxOrder = await Lesson.findOne({ course: course._id })
      .sort({ orderIndex: -1 })
      .select('orderIndex');
    
    const lesson = new Lesson({
      ...data,
      course: course._id,
      orderIndex: (maxOrder?.orderIndex || 0) + 1,
    });
    
    await lesson.save();
    
    res.status(201).json(lesson);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: 'Failed to add lesson' });
  }
});

// GET /api/courses/:id/lessons - Get lessons
router.get('/:id/lessons', authenticate, async (req, res) => {
  try {
    const lessons = await Lesson.find({ course: req.params.id })
      .sort({ orderIndex: 1 })
      .lean();
    
    // Get user's progress for each lesson
    const lessonProgress = await Promise.all(
      lessons.map(async (lesson) => {
        const progress = await import('../models/index.js').then(m => 
          m.LessonProgress.findOne({
            user: req.user!.userId,
            lesson: lesson._id,
          }).lean()
        );
        return {
          ...lesson,
          isCompleted: progress?.completed || false,
          watchTime: progress?.watchTime || 0,
        };
      })
    );
    
    res.json(lessonProgress);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch lessons' });
  }
});

// PUT /api/lessons/:id - Update lesson
router.put('/lessons/:id', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    
    const course = await Course.findById(lesson.course);
    
    if (req.user!.role !== 'admin' && course!.teacher.toString() !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const data = createLessonSchema.partial().parse(req.body);
    Object.assign(lesson, data);
    await lesson.save();
    
    res.json(lesson);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: 'Failed to update lesson' });
  }
});

// DELETE /api/lessons/:id - Delete lesson
router.delete('/lessons/:id', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    
    const course = await Course.findById(lesson.course);
    
    if (req.user!.role !== 'admin' && course!.teacher.toString() !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    await Lesson.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Lesson deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete lesson' });
  }
});

// POST /api/courses/:id/enroll - Enroll in course
router.post('/:id/enroll', authenticate, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    // Check if already enrolled
    const existing = await Enrollment.findOne({
      user: req.user!.userId,
      course: course._id,
    });
    
    if (existing) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }
    
    // For paid courses, this would integrate with payment
    // For now, all enrollments are free
    const enrollment = new Enrollment({
      user: req.user!.userId,
      course: course._id,
    });
    
    await enrollment.save();
    
    res.status(201).json({ message: 'Successfully enrolled', enrollment });
  } catch (err) {
    res.status(500).json({ error: 'Failed to enroll' });
  }
});

// GET /api/courses/:id/reviews - Get course reviews
router.get('/:id/reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ course: req.params.id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .lean();
    
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// POST /api/courses/:id/reviews - Add review
router.post('/:id/reviews', authenticate, async (req, res) => {
  try {
    // Check enrollment
    const enrollment = await Enrollment.findOne({
      user: req.user!.userId,
      course: req.params.id,
    });
    
    if (!enrollment) {
      return res.status(403).json({ error: 'You must be enrolled to review this course' });
    }
    
    const { rating, comment } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    
    // Check if already reviewed
    const existing = await Review.findOne({
      user: req.user!.userId,
      course: req.params.id,
    });
    
    if (existing) {
      existing.rating = rating;
      existing.comment = comment || '';
      await existing.save();
      await existing.populate('user', 'name avatar');
      return res.json(existing);
    }
    
    const review = new Review({
      user: req.user!.userId,
      course: req.params.id,
      rating,
      comment: comment || '',
    });
    
    await review.save();
    await review.populate('user', 'name avatar');
    
    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add review' });
  }
});

// GET /api/courses/:id/students - Get enrolled students (teacher)
router.get('/:id/students', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    if (req.user!.role !== 'admin' && course.teacher.toString() !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const students = await Enrollment.find({ course: course._id })
      .populate('user', 'name email avatar')
      .sort({ enrolledAt: -1 })
      .lean();
    
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

export default router;
