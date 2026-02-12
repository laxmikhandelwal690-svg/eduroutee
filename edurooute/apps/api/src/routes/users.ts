import { Router } from 'express';
import { User, Enrollment, QuizResult } from '../models/index.js';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().optional(),
  avatar: z.string().url().optional(),
  collegeId: z.string().optional(),
});

// GET /api/users - List all users (admin)
router.get('/', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    
    const query: any = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password -refreshToken -otp -otpExpires')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      User.countDocuments(query),
    ]);
    
    res.json({
      users,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET /api/users/me - Get current user profile
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user!.userId)
      .select('-password -refreshToken -otp -otpExpires')
      .lean();
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get stats based on role
    let stats = {};
    if (user.role === 'student') {
      const enrollments = await Enrollment.countDocuments({ user: user._id });
      const completedCourses = await Enrollment.countDocuments({
        user: user._id,
        completedAt: { $exists: true },
      });
      const quizzesTaken = await QuizResult.countDocuments({ user: user._id });
      
      stats = {
        enrollments,
        completedCourses,
        quizzesTaken,
      };
    } else if (user.role === 'teacher') {
      const courses = await import('../models/index.js').then(m =>
        m.Course.countDocuments({ teacher: user._id })
      );
      const students = await Enrollment.countDocuments({
        course: { $in: (await import('../models/index.js').then(m =>
          m.Course.find({ teacher: user._id }).select('_id')
        )).map((c: any) => c._id) },
      });
      
      stats = {
        courses,
        students,
      };
    }
    
    res.json({ ...user, stats });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// GET /api/users/:id - Get user by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -refreshToken -otp -otpExpires')
      .lean();
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// PUT /api/users/me - Update current user profile
router.put('/me', authenticate, async (req, res) => {
  try {
    const data = updateUserSchema.parse(req.body);
    
    const user = await User.findByIdAndUpdate(
      req.user!.userId,
      { $set: data },
      { new: true }
    ).select('-password -refreshToken -otp -otpExpires');
    
    res.json(user);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// PUT /api/users/:id - Update user (admin)
router.put('/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const { role, collegeIdVerified, ...data } = req.body;
    
    const updateData: any = { ...data };
    if (role) updateData.role = role;
    if (collegeIdVerified !== undefined) updateData.collegeIdVerified = collegeIdVerified;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    ).select('-password -refreshToken -otp -otpExpires');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// POST /api/users/me/verify-college - Verify college ID (placeholder)
router.post('/me/verify-college', authenticate, async (req, res) => {
  try {
    const { collegeId } = req.body;
    
    if (!collegeId) {
      return res.status(400).json({ error: 'College ID is required' });
    }
    
    // Placeholder: In production, this would integrate with college verification API
    // For now, we'll simulate verification after a delay
    
    const user = await User.findById(req.user!.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    user.collegeId = collegeId;
    // Simulate successful verification after 2 seconds
    user.collegeIdVerified = true;
    
    await user.save();
    
    res.json({
      message: 'College ID verified successfully',
      collegeIdVerified: true,
    });
  } catch (err) {
    res.status(500).json({ error: 'Verification failed' });
  }
});

// POST /api/users/me/link-github - Link GitHub account (placeholder)
router.post('/me/link-github', authenticate, async (req, res) => {
  try {
    // Placeholder: In production, this would use OAuth flow
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'Authorization code is required' });
    }
    
    // Simulate GitHub linking
    const user = await User.findById(req.user!.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // In production: Exchange code for access token, get user info from GitHub
    user.githubId = `gh_${Date.now()}`;
    await user.save();
    
    res.json({
      message: 'GitHub account linked successfully',
      githubId: user.githubId,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to link GitHub account' });
  }
});

// POST /api/users/me/link-linkedin - Link LinkedIn account (placeholder)
router.post('/me/link-linkedin', authenticate, async (req, res) => {
  try {
    // Placeholder: In production, this would use OAuth flow
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'Authorization code is required' });
    }
    
    const user = await User.findById(req.user!.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // In production: Exchange code for access token, get user info from LinkedIn
    user.linkedinId = `li_${Date.now()}`;
    await user.save();
    
    res.json({
      message: 'LinkedIn account linked successfully',
      linkedinId: user.linkedinId,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to link LinkedIn account' });
  }
});

// GET /api/users/teachers - Get all teachers
router.get('/teachers', async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' })
      .select('name avatar bio')
      .lean();
    
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch teachers' });
  }
});

export default router;
