import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['student', 'teacher']).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const verifyEmailSchema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().optional(),
  avatar: z.string().url().optional(),
  collegeId: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const buddyMessageSchema = z.object({
  message: z.string().min(1, 'Message is required'),
  language: z.enum(['en', 'hi']).optional(),
});

export const createCourseSchema = z.object({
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

export const createLessonSchema = z.object({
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

export const createAssessmentSchema = z.object({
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

export const submitQuizSchema = z.object({
  answers: z.record(z.string(), z.number()),
  timeTaken: z.number().optional(),
});

export const createInternshipSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  companyName: z.string().optional(),
  location: z.string().optional(),
  type: z.enum(['remote', 'onsite', 'hybrid']).optional(),
  duration: z.string().optional(),
  stipend: z.string().optional(),
  skills: z.array(z.string()).optional(),
  requiredLevel: z.enum(['beginner', 'intermediate', 'pro', 'all']).optional(),
  deadline: z.string().optional(),
});

export const createEventSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  type: z.enum(['workshop', 'webinar', 'hackathon', 'contest', 'meetup', 'other']).optional(),
  date: z.string(),
  endDate: z.string().optional(),
  location: z.string().optional(),
  city: z.string().optional(),
  mode: z.enum(['online', 'offline', 'hybrid']).optional(),
  organizer: z.string().optional(),
  registrationLink: z.string().url().optional(),
  price: z.number().min(0).optional(),
  maxParticipants: z.number().min(0).optional(),
  tags: z.array(z.string()).optional(),
});

export const createCompanySchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  description: z.string().optional(),
  website: z.string().url().optional(),
  industry: z.string().optional(),
  size: z.string().optional(),
  headquarters: z.string().optional(),
  cultureVideo: z.string().optional(),
  cultureDescription: z.string().optional(),
  hiringRoles: z.array(z.object({
    title: z.string(),
    description: z.string().optional(),
    requirements: z.array(z.string()).optional(),
    applyLink: z.string().optional(),
  })).optional(),
});

export const createRewardSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  type: z.enum(['discount', 'certificate', 'badge', 'access', 'other']).optional(),
  discountPercent: z.number().min(0).max(100).optional(),
  partnerName: z.string().optional(),
  code: z.string().optional(),
  pointsRequired: z.number().min(0).optional(),
  validUntil: z.string().optional(),
});

export const createSoftSkillSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  category: z.string().optional(),
  lessons: z.array(z.object({
    title: z.string(),
    content: z.string().optional(),
    videoUrl: z.string().optional(),
    durationMinutes: z.number().optional(),
  })).optional(),
});
