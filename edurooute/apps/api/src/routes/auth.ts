import { Router } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from '../models/index.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { registerSchema, loginSchema, verifyEmailSchema } from '../validators/auth.js';

const router = Router();

// Generate OTP
function generateOTP(): string {
  return crypto.randomInt(100000, 999999).toString();
}

// Generate tokens
function generateTokens(userId: string) {
  const accessToken = jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '15m' }
  );
  
  const refreshToken = jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET || 'refresh-secret',
    { expiresIn: '7d' }
  );
  
  return { accessToken, refreshToken };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const data = registerSchema.parse(req.body);
    
    // Check if user exists
    const existingUser = await User.findOne({ email: data.email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    // Create user
    const user = new User({
      email: data.email.toLowerCase(),
      password: data.password,
      name: data.name,
      role: data.role || 'student',
    });
    
    // Generate OTP for email verification (simulated)
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    await user.save();
    
    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id.toString());
    
    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();
    
    // Simulate sending OTP email
    console.log(`📧 OTP sent to ${user.email}: ${otp}`);
    
    res.status(201).json({
      message: 'Registration successful. Please verify your email.',
      accessToken,
      refreshToken,
      user: user.toJSON(),
      requiresVerification: true,
    });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const data = loginSchema.parse(req.body);
    
    // Find user
    const user = await User.findOne({ email: data.email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Check password
    const isMatch = await user.comparePassword(data.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id.toString());
    
    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();
    
    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: user.toJSON(),
    });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }
    
    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || 'refresh-secret'
    ) as { userId: string };
    
    // Find user
    const user = await User.findById(decoded.userId);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }
    
    // Generate new tokens
    const tokens = generateTokens(user._id.toString());
    
    // Save new refresh token
    user.refreshToken = tokens.refreshToken;
    await user.save();
    
    res.json({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (err) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user.toJSON());
  } catch (err) {
    res.status(500).json({ error: 'Failed to get user' });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (user) {
      user.refreshToken = '';
      await user.save();
    }
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Logout failed' });
  }
});

// POST /api/auth/verify-email
router.post('/verify-email', authenticate, async (req, res) => {
  try {
    const data = verifyEmailSchema.parse(req.body);
    
    const user = await User.findById(req.user!.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Check OTP
    if (user.otp !== data.otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }
    
    if (user.otpExpires && user.otpExpires < new Date()) {
      return res.status(400).json({ error: 'OTP expired' });
    }
    
    // Mark as verified (you could add an emailVerified field)
    user.otp = '';
    user.otpExpires = null;
    await user.save();
    
    res.json({ message: 'Email verified successfully' });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: 'Verification failed' });
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Generate new OTP
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    
    console.log(`📧 New OTP sent to ${user.email}: ${otp}`);
    
    res.json({ message: 'OTP sent successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// POST /api/auth/send-otp (for password reset simulation)
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email required' });
    }
    
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Don't reveal if user exists
      return res.json({ message: 'If email exists, OTP will be sent' });
    }
    
    // Generate OTP
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    
    console.log(`📧 Password reset OTP for ${user.email}: ${otp}`);
    
    res.json({ message: 'If email exists, OTP will be sent' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

export default router;
