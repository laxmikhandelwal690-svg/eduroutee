import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'edurooute.db');

// Initialize database
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT CHECK(role IN ('student', 'teacher', 'admin')) DEFAULT 'student',
    avatar TEXT,
    bio TEXT,
    college_id TEXT DEFAULT '',
    college_id_verified INTEGER DEFAULT 0,
    email_verified INTEGER DEFAULT 0,
    points INTEGER DEFAULT 0,
    streak INTEGER DEFAULT 0,
    language TEXT DEFAULT 'en',
    otp TEXT DEFAULT '',
    otp_expires TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS roadmap_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    thumbnail TEXT,
    category TEXT,
    difficulty TEXT DEFAULT 'beginner',
    estimated_hours INTEGER DEFAULT 0,
    is_published INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS roadmap_modules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role_id INTEGER REFERENCES roadmap_roles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    level TEXT DEFAULT 'beginner'
  );

  CREATE TABLE IF NOT EXISTS roadmap_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id INTEGER REFERENCES roadmap_modules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    video_url TEXT,
    resources TEXT,
    estimated_hours REAL DEFAULT 1,
    order_index INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS user_roadmap_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    role_id INTEGER REFERENCES roadmap_roles(id),
    current_level TEXT DEFAULT 'beginner',
    total_tasks_completed INTEGER DEFAULT 0,
    points_earned INTEGER DEFAULT 0,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_activity_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    UNIQUE(user_id, role_id)
  );

  CREATE TABLE IF NOT EXISTS module_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    module_id INTEGER REFERENCES roadmap_modules(id),
    completed INTEGER DEFAULT 0,
    completed_at DATETIME,
    tasks_completed TEXT DEFAULT '[]',
    UNIQUE(user_id, module_id)
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    thumbnail TEXT,
    teacher_id INTEGER REFERENCES users(id),
    category TEXT,
    level TEXT CHECK(level IN ('beginner', 'intermediate', 'advanced')),
    price REAL DEFAULT 0,
    duration_hours INTEGER,
    is_published INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    video_url TEXT,
    order_index INTEGER,
    duration_minutes INTEGER
  );

  CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    course_id INTEGER REFERENCES courses(id),
    progress REAL DEFAULT 0,
    enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
  );

  CREATE TABLE IF NOT EXISTS lesson_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    lesson_id INTEGER REFERENCES lessons(id) ON DELETE CASCADE,
    completed INTEGER DEFAULT 0,
    completed_at DATETIME,
    UNIQUE(user_id, lesson_id)
  );

  CREATE TABLE IF NOT EXISTS assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER REFERENCES courses(id),
    title TEXT NOT NULL,
    description TEXT,
    passing_score INTEGER DEFAULT 70,
    is_weekly INTEGER DEFAULT 0,
    week_number INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS quiz_questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assessment_id INTEGER REFERENCES assessments(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    options TEXT NOT NULL,
    correct_answer INTEGER,
    points INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS quiz_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    assessment_id INTEGER REFERENCES assessments(id),
    score REAL,
    passed INTEGER,
    answers TEXT,
    total_points INTEGER,
    earned_points INTEGER,
    attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    course_id INTEGER REFERENCES courses(id),
    rating INTEGER CHECK(rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
  );

  CREATE TABLE IF NOT EXISTS internships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    company_name TEXT,
    location TEXT,
    type TEXT DEFAULT 'onsite',
    duration TEXT,
    stipend TEXT,
    skills TEXT,
    required_level TEXT DEFAULT 'all',
    is_active INTEGER DEFAULT 1,
    deadline TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS internship_applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    internship_id INTEGER REFERENCES internships(id),
    user_id INTEGER REFERENCES users(id),
    status TEXT DEFAULT 'pending',
    resume TEXT,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(internship_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    logo TEXT,
    cover_image TEXT,
    website TEXT,
    industry TEXT,
    size TEXT,
    headquarters TEXT,
    culture_video TEXT,
    culture_description TEXT,
    hiring_roles TEXT,
    is_hiring INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT DEFAULT 'workshop',
    thumbnail TEXT,
    date TEXT,
    end_date TEXT,
    location TEXT,
    city TEXT,
    mode TEXT DEFAULT 'online',
    organizer TEXT,
    registration_link TEXT,
    price REAL DEFAULT 0,
    max_participants INTEGER,
    current_participants INTEGER DEFAULT 0,
    is_published INTEGER DEFAULT 1,
    tags TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rewards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT DEFAULT 'discount',
    discount_percent INTEGER DEFAULT 0,
    partner_name TEXT,
    partner_logo TEXT,
    code TEXT,
    image TEXT,
    points_required INTEGER DEFAULT 0,
    valid_until TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS soft_skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    thumbnail TEXT,
    is_published INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS soft_skill_lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    skill_id INTEGER REFERENCES soft_skills(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    video_url TEXT,
    order_index INTEGER,
    duration_minutes INTEGER DEFAULT 5
  );

  CREATE TABLE IF NOT EXISTS soft_skill_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    skill_id INTEGER REFERENCES soft_skills(id),
    score INTEGER,
    completed INTEGER DEFAULT 0,
    attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed data
function seedDatabase() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (userCount.count > 0) {
    console.log('Database already seeded');
    return;
  }

  console.log('Seeding database...');

  const hashedPassword = bcrypt.hashSync('password123', 10);

  // Create users
  db.prepare(`INSERT INTO users (email, password, name, role, avatar, bio) VALUES (?, ?, ?, ?, ?, ?)`)
    .run('admin@edurooute.com', hashedPassword, 'Admin User', 'admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', 'Platform administrator');
  db.prepare(`INSERT INTO users (email, password, name, role, avatar, bio) VALUES (?, ?, ?, ?, ?, ?)`)
    .run('teacher@edurooute.com', hashedPassword, 'Sarah Mitchell', 'teacher', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', 'Senior Software Engineer with 10+ years experience');
  db.prepare(`INSERT INTO users (email, password, name, role, avatar, bio) VALUES (?, ?, ?, ?, ?, ?)`)
    .run('teacher2@edurooute.com', hashedPassword, 'Dr. James Chen', 'teacher', 'https://api.dicebear.com/7.x/avataaars/svg?seed=james', 'PhD in Computer Science, AI/ML researcher');
  db.prepare(`INSERT INTO users (email, password, name, role, avatar, bio) VALUES (?, ?, ?, ?, ?, ?)`)
    .run('student@edurooute.com', hashedPassword, 'Alex Johnson', 'student', 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', 'Aspiring full-stack developer');
  db.prepare(`INSERT INTO users (email, password, name, role, avatar, bio) VALUES (?, ?, ?, ?, ?, ?)`)
    .run('student2@edurooute.com', hashedPassword, 'Emily Davis', 'student', 'https://api.dicebear.com/7.x/avataaars/svg?seed=emily', 'UX Design enthusiast');

  // Create roadmap roles
  const roadmaps = [
    { title: 'Frontend Developer', description: 'Master HTML, CSS, JavaScript, React, and modern frontend frameworks.', category: 'Web Development', difficulty: 'beginner', hours: 120 },
    { title: 'Backend Developer', description: 'Learn server-side programming, databases, APIs, and cloud infrastructure.', category: 'Web Development', difficulty: 'intermediate', hours: 150 },
    { title: 'Data Analyst', description: 'Analyze data, create visualizations, and derive insights using Python and SQL.', category: 'Data Science', difficulty: 'beginner', hours: 80 },
    { title: 'Cybersecurity Specialist', description: 'Protect systems, conduct security audits, and manage security incidents.', category: 'IT Security', difficulty: 'advanced', hours: 200 },
    { title: 'UI/UX Designer', description: 'Design user interfaces and experiences using Figma, research, and prototyping.', category: 'Design', difficulty: 'beginner', hours: 60 },
  ];

  roadmaps.forEach(r => {
    db.prepare(`INSERT INTO roadmap_roles (title, description, category, difficulty, estimated_hours) VALUES (?, ?, ?, ?, ?)`)
      .run(r.title, r.description, r.category, r.difficulty, r.hours);
  });

  // Add modules and tasks for Frontend Developer
  const frontendModules = [
    { title: 'HTML & CSS Fundamentals', level: 'beginner', tasks: [
      { title: 'Learn HTML basics', hours: 4 },
      { title: 'CSS selectors and properties', hours: 6 },
      { title: 'Flexbox layout', hours: 5 },
      { title: 'CSS Grid layout', hours: 5 },
      { title: 'Build a landing page', hours: 8 },
    ]},
    { title: 'JavaScript Essentials', level: 'beginner', tasks: [
      { title: 'Variables and data types', hours: 4 },
      { title: 'Functions and scope', hours: 6 },
      { title: 'DOM manipulation', hours: 8 },
      { title: 'Event handling', hours: 5 },
      { title: 'Async JavaScript', hours: 8 },
    ]},
    { title: 'React Development', level: 'intermediate', tasks: [
      { title: 'Components and props', hours: 6 },
      { title: 'State and hooks', hours: 8 },
      { title: 'React Router', hours: 5 },
      { title: 'API integration', hours: 6 },
      { title: 'Build a todo app', hours: 10 },
    ]},
    { title: 'Advanced React Patterns', level: 'pro', tasks: [
      { title: 'Custom hooks', hours: 6 },
      { title: 'Context API', hours: 5 },
      { title: 'Performance optimization', hours: 8 },
      { title: 'Testing React apps', hours: 10 },
      { title: 'Build a full-stack app', hours: 20 },
    ]},
  ];

  frontendModules.forEach((mod, mi) => {
    db.prepare(`INSERT INTO roadmap_modules (role_id, title, description, order_index, level) VALUES (?, ?, ?, ?, ?)`)
      .run(1, mod.title, `Learn ${mod.title}`, mi + 1, mod.level);
    mod.tasks.forEach((task, ti) => {
      db.prepare(`INSERT INTO roadmap_tasks (module_id, title, description, estimated_hours, order_index) VALUES (?, ?, ?, ?, ?)`)
        .run(mi + 1, task.title, `Complete ${task.title}`, task.hours, ti + 1);
    });
  });

  // Add modules for other roles
  ['Backend Developer', 'Data Analyst', 'Cybersecurity Specialist', 'UI/UX Designer'].forEach((role, idx) => {
    const modules = ['Foundation', 'Core Skills', 'Advanced Topics', 'Final Project'];
    modules.forEach((mod, mi) => {
      db.prepare(`INSERT INTO roadmap_modules (role_id, title, description, order_index, level) VALUES (?, ?, ?, ?, ?)`)
        .run(idx + 2, mod, `Complete ${mod} for ${role}`, mi + 1, mi < 2 ? 'beginner' : mi === 2 ? 'intermediate' : 'pro');
    });
  });

  // Create courses
  const courses = [
    { title: 'Complete Web Development Bootcamp 2024', description: 'Master HTML, CSS, JavaScript, React, Node.js', category: 'Web Development', level: 'beginner', price: 99.99, hours: 48 },
    { title: 'Advanced React Patterns & Performance', description: 'Take your React skills to the next level', category: 'Web Development', level: 'advanced', price: 149.99, hours: 24 },
    { title: 'Machine Learning Fundamentals with Python', description: 'Learn ML concepts and build predictive models', category: 'Data Science', level: 'intermediate', price: 129.99, hours: 36 },
    { title: 'UI/UX Design Masterclass', description: 'Design beautiful user interfaces', category: 'Design', level: 'beginner', price: 79.99, hours: 28 },
    { title: 'Python for Data Analysis', description: 'Analyze data with Python and Pandas', category: 'Data Science', level: 'intermediate', price: 89.99, hours: 20 },
    { title: 'DevOps & Cloud Computing', description: 'Master Docker, Kubernetes, AWS', category: 'DevOps', level: 'advanced', price: 159.99, hours: 32 },
  ];

  courses.forEach((c, i) => {
    const teacherId = i % 2 === 0 ? 2 : 3;
    db.prepare(`INSERT INTO courses (title, description, teacher_id, category, level, price, duration_hours, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(c.title, c.description, teacherId, c.category, c.level, c.price, c.hours, 1);
  });

  // Add lessons to first course
  const lessons = [
    { title: 'Introduction to Web Development', duration: 15, content: 'Welcome to the course!' },
    { title: 'HTML Fundamentals', duration: 45, content: 'Learn HTML basics' },
    { title: 'CSS Styling Essentials', duration: 60, content: 'Master CSS styling' },
    { title: 'JavaScript Basics', duration: 75, content: 'JavaScript fundamentals' },
    { title: 'Building Interactive Forms', duration: 40, content: 'Create forms with validation' },
    { title: 'Responsive Design', duration: 50, content: 'Media queries and responsive layouts' },
  ];

  lessons.forEach((l, i) => {
    db.prepare(`INSERT INTO lessons (course_id, title, content, video_url, order_index, duration_minutes) VALUES (?, ?, ?, ?, ?, ?)`)
      .run(1, l.title, l.content, 'https://www.youtube.com/embed/dQw4w9WgXcQ', i + 1, l.duration);
  });

  // Create assessments
  db.prepare(`INSERT INTO assessments (course_id, title, description, passing_score, is_weekly, week_number) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(1, 'Web Development Fundamentals Quiz', 'Test your HTML, CSS, JS knowledge', 70, 0, null);
  db.prepare(`INSERT INTO assessments (course_id, title, description, passing_score, is_weekly, week_number) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(1, 'Weekly Assessment - Week 1', 'Weekly test on basics', 60, 1, 1);

  // Add quiz questions
  const questions = [
    { question: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlink Text Management'], correct: 0 },
    { question: 'Which CSS property changes text color?', options: ['font-color', 'text-color', 'color', 'foreground-color'], correct: 2 },
    { question: 'How do you declare a JavaScript variable?', options: ['variable x = 5', 'let x = 5', 'v x = 5', 'var: x = 5'], correct: 1 },
    { question: 'What is the correct HTML tag for the largest heading?', options: ['<heading>', '<h6>', '<h1>', '<head>'], correct: 2 },
    { question: 'Which CSS property creates a flex container?', options: ['flex: container', 'display: flex', 'flexbox: true', 'container: flex'], correct: 1 },
  ];

  questions.forEach(q => {
    db.prepare(`INSERT INTO quiz_questions (assessment_id, question, options, correct_answer, points) VALUES (?, ?, ?, ?, ?)`)
      .run(1, q.question, JSON.stringify(q.options), q.correct, 1);
  });

  // Create internships
  const internships = [
    { title: 'Frontend Developer Intern', company: 'TechCorp', location: 'Remote', type: 'remote', duration: '6 months', stipend: '$1000/month', skills: 'React, JavaScript, CSS', level: 'beginner' },
    { title: 'Backend Developer Intern', company: 'DataFlow Inc', location: 'Bangalore', type: 'onsite', duration: '3 months', stipend: '₹25,000/month', skills: 'Node.js, Python, SQL', level: 'intermediate' },
    { title: 'Data Analyst Intern', company: 'Analytics Pro', location: 'Remote', type: 'hybrid', duration: '4 months', stipend: '$800/month', skills: 'Python, SQL, Tableau', level: 'beginner' },
    { title: 'DevOps Engineer Intern', company: 'CloudTech', location: 'Pune', type: 'onsite', duration: '6 months', stipend: '₹30,000/month', skills: 'Docker, AWS, Kubernetes', level: 'pro' },
  ];

  internships.forEach(i => {
    db.prepare(`INSERT INTO internships (title, description, company_name, location, type, duration, stipend, skills, required_level) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(i.title, `Join ${i.company} as a ${i.title}`, i.company, i.location, i.type, i.duration, i.stipend, i.skills, i.level);
  });

  // Create companies
  const companies = [
    { name: 'Google', description: 'Leading tech company', industry: 'Technology', size: '10000+', headquarters: 'Mountain View, CA', is_hiring: 1 },
    { name: 'Microsoft', description: 'Software and cloud computing', industry: 'Technology', size: '10000+', headquarters: 'Redmond, WA', is_hiring: 1 },
    { name: 'Amazon', description: 'E-commerce and cloud services', industry: 'E-commerce', size: '10000+', headquarters: 'Seattle, WA', is_hiring: 1 },
    { name: 'Flipkart', description: 'India\'s leading e-commerce', industry: 'E-commerce', size: '1000-5000', headquarters: 'Bangalore', is_hiring: 1 },
    { name: 'Wipro', description: 'IT consulting and services', industry: 'IT Services', size: '10000+', headquarters: 'Bangalore', is_hiring: 1 },
  ];

  companies.forEach(c => {
    db.prepare(`INSERT INTO companies (name, description, industry, size, headquarters, is_hiring, hiring_roles) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(c.name, c.description, c.industry, c.size, c.headquarters, c.is_hiring, JSON.stringify([
        { title: 'Software Engineer', description: 'Build amazing products', requirements: ['React', 'Node.js'] },
        { title: 'Data Scientist', description: 'Analyze large datasets', requirements: ['Python', 'ML'] },
      ]));
  });

  // Create events
  const events = [
    { title: 'React Workshop 2024', type: 'workshop', date: '2024-02-15', city: 'Mumbai', mode: 'online', price: 0, organizer: 'EDUROUTE' },
    { title: 'Hackathon: Build for Good', type: 'hackathon', date: '2024-03-01', city: 'Bangalore', mode: 'offline', price: 0, organizer: 'TechForGood' },
    { title: 'AI/ML Webinar', type: 'webinar', date: '2024-02-20', city: 'Delhi', mode: 'online', price: 499, organizer: 'AI Society' },
    { title: 'Design Sprint Meetup', type: 'meetup', date: '2024-02-25', city: 'Pune', mode: 'offline', price: 0, organizer: 'Design Guild' },
  ];

  events.forEach(e => {
    db.prepare(`INSERT INTO events (title, type, date, city, mode, price, organizer, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(e.title, e.type, e.date, e.city, e.mode, e.price, e.organizer, 1);
  });

  // Create rewards
  const rewards = [
    { title: '50% off IIT Jodhpur Courses', type: 'discount', discount: 50, partner: 'IIT Jodhpur', points: 500, code: 'IIT50' },
    { title: 'Free Coursera Certificate', type: 'certificate', discount: 100, partner: 'Coursera', points: 1000, code: 'COURSERA' },
    { title: '1 Month GitHub Pro', type: 'access', discount: 100, partner: 'GitHub', points: 300, code: 'GHPRO' },
    { title: 'AWS Cloud Practitioner Badge', type: 'badge', discount: 0, partner: 'AWS', points: 750, code: 'AWSBadge' },
  ];

  rewards.forEach(r => {
    db.prepare(`INSERT INTO rewards (title, type, discount_percent, partner_name, points_required, code, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(r.title, r.type, r.discount, r.partner, r.points, r.code, 1);
  });

  // Create soft skills
  const softSkills = [
    { title: 'Communication Skills', description: 'Master professional communication', category: 'Professional' },
    { title: 'Time Management', description: 'Learn to manage your time effectively', category: 'Productivity' },
    { title: 'Leadership Skills', description: 'Develop leadership qualities', category: 'Management' },
    { title: 'Problem Solving', description: 'Enhance analytical thinking', category: 'Thinking' },
    { title: 'Teamwork & Collaboration', description: 'Work effectively in teams', category: 'Professional' },
  ];

  softSkills.forEach((s, i) => {
    db.prepare(`INSERT INTO soft_skills (title, description, category, is_published) VALUES (?, ?, ?, ?)`)
      .run(s.title, s.description, s.category, 1);
    // Add sample lessons
    db.prepare(`INSERT INTO soft_skill_lessons (skill_id, title, content, duration_minutes, order_index) VALUES (?, ?, ?, ?, ?)`)
      .run(i + 1, `Introduction to ${s.title}`, `Learn the basics of ${s.title}`, 5, 1);
    db.prepare(`INSERT INTO soft_skill_lessons (skill_id, title, content, duration_minutes, order_index) VALUES (?, ?, ?, ?, ?)`)
      .run(i + 1, `Advanced ${s.title}`, `Master ${s.title} with practical exercises`, 10, 2);
  });

  // Create enrollments and progress
  db.prepare(`INSERT INTO enrollments (user_id, course_id, progress) VALUES (?, ?, ?)`).run(4, 1, 60);
  db.prepare(`INSERT INTO enrollments (user_id, course_id, progress) VALUES (?, ?, ?)`).run(4, 2, 25);
  db.prepare(`INSERT INTO enrollments (user_id, course_id, progress) VALUES (?, ?, ?)`).run(5, 1, 100);

  // Mark lessons complete
  for (let i = 1; i <= 4; i++) {
    db.prepare(`INSERT INTO lesson_progress (user_id, lesson_id, completed) VALUES (?, ?, ?)`).run(4, i, 1);
  }

  // Create quiz results
  db.prepare(`INSERT INTO quiz_results (user_id, assessment_id, score, passed, total_points, earned_points) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(4, 1, 80, 1, 5, 4);

  // Add user roadmap progress
  db.prepare(`INSERT INTO user_roadmap_progress (user_id, role_id, current_level, total_tasks_completed, points_earned) VALUES (?, ?, ?, ?, ?)`)
    .run(4, 1, 'beginner', 8, 80);

  console.log('Database seeded successfully!');
}

seedDatabase();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'edurooute_super_secret_jwt_key_2024';

// Middleware
app.use(cors());
app.use(express.json());

// Auth middleware
const authenticate = (req: any, res: any, next: Function) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const optionalAuth = (req: any, res: any, next: Function) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch {}
  }
  next();
};

const requireRole = (...roles: string[]) => (req: any, res: any, next: Function) => {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Insufficient permissions' });
  next();
};

// ============ AUTH ROUTES ============

app.post('/api/auth/register', (req, res) => {
  try {
    const { email, password, name, role } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    const hashedPassword = bcrypt.hashSync(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const result = db.prepare(`INSERT INTO users (email, password, name, role, otp, otp_expires) VALUES (?, ?, ?, ?, ?, datetime('now', '+10 minutes'))`)
      .run(email, hashedPassword, name, role || 'student', otp);
    const token = jwt.sign({ id: result.lastInsertRowid, email, name, role: role || 'student' }, JWT_SECRET, { expiresIn: '7d' });
    console.log(`📧 OTP for ${email}: ${otp}`);
    res.status(201).json({ message: 'User created. Check console for OTP.', token, user: { id: result.lastInsertRowid, email, name, role: role || 'student' }, requiresVerification: true, otp });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Login successful', token, user: { id: user.id, email: user.email, name: user.name, role: user.role, avatar: user.avatar, bio: user.bio } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', authenticate, (req: any, res) => {
  const user = db.prepare('SELECT id, email, name, role, avatar, bio, college_id, college_id_verified, points, streak, language FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

app.post('/api/auth/verify-email', authenticate, (req: any, res) => {
  const { otp } = req.body;
  const user: any = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });
  db.prepare('UPDATE users SET otp = "", email_verified = 1 WHERE id = ?').run(req.user.id);
  res.json({ message: 'Email verified successfully' });
});

app.post('/api/auth/resend-otp', authenticate, (req: any, res) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  db.prepare('UPDATE users SET otp = ?, otp_expires = datetime("now", "+10 minutes") WHERE id = ?').run(otp, req.user.id);
  const user: any = db.prepare('SELECT email FROM users WHERE id = ?').get(req.user.id);
  console.log(`📧 New OTP for ${user.email}: ${otp}`);
  res.json({ message: 'OTP sent', otp });
});

app.post('/api/auth/logout', authenticate, () => {
  res.json({ message: 'Logged out successfully' });
});

// ============ ROADMAP ROUTES ============

app.get('/api/roadmaps', (req, res) => {
  const roadmaps = db.prepare(`SELECT * FROM roadmap_roles WHERE is_published = 1 ORDER BY created_at DESC`).all();
  res.json(roadmaps);
});

app.get('/api/roadmaps/:id', (req, res) => {
  const role: any = db.prepare('SELECT * FROM roadmap_roles WHERE id = ?').get(req.params.id);
  if (!role) return res.status(404).json({ error: 'Roadmap not found' });
  const modules = db.prepare('SELECT * FROM roadmap_modules WHERE role_id = ? ORDER BY order_index').all(req.params.id);
  const modulesWithTasks = modules.map((mod: any) => {
    const tasks = db.prepare('SELECT * FROM roadmap_tasks WHERE module_id = ? ORDER BY order_index').all(mod.id);
    return { ...mod, tasks };
  });
  res.json({ ...role, modules: modulesWithTasks });
});

app.post('/api/roadmaps/:id/progress', authenticate, (req: any, res) => {
  const { taskId, moduleId } = req.body;
  const roleId = req.params.id;
  // Get or create progress
  let progress: any = db.prepare('SELECT * FROM user_roadmap_progress WHERE user_id = ? AND role_id = ?').get(req.user.id, roleId);
  if (!progress) {
    db.prepare('INSERT INTO user_roadmap_progress (user_id, role_id) VALUES (?, ?)').run(req.user.id, roleId);
    progress = db.prepare('SELECT * FROM user_roadmap_progress WHERE user_id = ? AND role_id = ?').get(req.user.id, roleId);
  }
  // Update module progress
  let moduleProgress: any = db.prepare('SELECT * FROM module_progress WHERE user_id = ? AND module_id = ?').get(req.user.id, moduleId);
  const tasksCompleted = moduleProgress ? JSON.parse(moduleProgress.tasks_completed || '[]') : [];
  if (!tasksCompleted.includes(taskId)) {
    tasksCompleted.push(taskId);
    const totalTasks = db.prepare('SELECT COUNT(*) as count FROM roadmap_tasks WHERE module_id = ?').get(moduleId) as any;
    const completed = tasksCompleted.length >= totalTasks.count ? 1 : 0;
    if (moduleProgress) {
      db.prepare('UPDATE module_progress SET tasks_completed = ?, completed = ?, completed_at = ? WHERE id = ?')
        .run(JSON.stringify(tasksCompleted), completed, completed ? new Date().toISOString() : null, moduleProgress.id);
    } else {
      db.prepare('INSERT INTO module_progress (user_id, module_id, tasks_completed, completed, completed_at) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, moduleId, JSON.stringify(tasksCompleted), completed, completed ? new Date().toISOString() : null);
    }
    // Update points
    db.prepare('UPDATE user_roadmap_progress SET total_tasks_completed = total_tasks_completed + 1, points_earned = points_earned + 10, last_activity_at = ? WHERE id = ?')
      .run(new Date().toISOString(), progress.id);
    db.prepare('UPDATE users SET points = points + 10 WHERE id = ?').run(req.user.id);
  }
  const updated = db.prepare('SELECT * FROM user_roadmap_progress WHERE user_id = ? AND role_id = ?').get(req.user.id, roleId);
  res.json(updated);
});

app.get('/api/roadmaps/:id/user-progress', authenticate, (req, res) => {
  const progress = db.prepare('SELECT * FROM user_roadmap_progress WHERE user_id = ? AND role_id = ?').get(req.user.id, req.params.id);
  if (!progress) return res.json({ started: false });
  const moduleProgress = db.prepare('SELECT * FROM module_progress WHERE user_id = ? AND module_id IN (SELECT id FROM roadmap_modules WHERE role_id = ?)')
    .all(req.user.id, req.params.id);
  res.json({ started: true, progress, moduleProgress });
});

// ============ COURSES ROUTES ============

app.get('/api/courses', optionalAuth, (req, res) => {
  const { category, level, search } = req.query;
  let query = 'SELECT c.*, u.name as teacher_name, u.avatar as teacher_avatar, (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as enrollment_count, (SELECT AVG(rating) FROM reviews WHERE course_id = c.id) as avg_rating FROM courses c JOIN users u ON c.teacher_id = u.id WHERE c.is_published = 1';
  const params: any[] = [];
  if (category) { query += ' AND c.category = ?'; params.push(category); }
  if (level) { query += ' AND c.level = ?'; params.push(level); }
  if (search) { query += ' AND (c.title LIKE ? OR c.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  query += ' ORDER BY c.created_at DESC';
  const courses = db.prepare(query).all(...params);
  res.json(courses);
});

app.get('/api/courses/categories', (req, res) => {
  const categories = db.prepare("SELECT DISTINCT category FROM courses WHERE is_published = 1 AND category != ''").all();
  res.json(categories.map((c: any) => c.category));
});

app.get('/api/courses/:id', optionalAuth, (req, res) => {
  const course: any = db.prepare(`SELECT c.*, u.name as teacher_name, u.avatar as teacher_avatar, u.bio as teacher_bio, (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as enrollment_count, (SELECT AVG(rating) FROM reviews WHERE course_id = c.id) as avg_rating FROM courses c JOIN users u ON c.teacher_id = u.id WHERE c.id = ?`).get(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const lessons = db.prepare('SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index').all(req.params.id);
  const reviews = db.prepare('SELECT r.*, u.name as user_name, u.avatar as user_avatar FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.course_id = ? ORDER BY r.created_at DESC').all(req.params.id);
  let enrollment = null;
  if (req.user) {
    enrollment = db.prepare('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?').get(req.user.id, req.params.id);
  }
  res.json({ ...course, lessons, reviews, enrollment });
});

app.post('/api/courses', authenticate, requireRole('teacher', 'admin'), (req, res) => {
  const { title, description, category, level, price, duration_hours } = req.body;
  const result = db.prepare('INSERT INTO courses (title, description, teacher_id, category, level, price, duration_hours, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, 1)')
    .run(title, description, req.user.id, category, level, price, duration_hours);
  res.status(201).json({ id: result.lastInsertRowid, title, description });
});

app.post('/api/courses/:id/enroll', authenticate, (req, res) => {
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const existing = db.prepare('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?').get(req.user.id, req.params.id);
  if (existing) return res.status(400).json({ error: 'Already enrolled' });
  db.prepare('INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)').run(req.user.id, req.params.id);
  res.status(201).json({ message: 'Successfully enrolled' });
});

app.post('/api/lessons/:id/complete', authenticate, (req, res) => {
  const lesson: any = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  const enrollment = db.prepare('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?').get(req.user.id, lesson.course_id);
  if (!enrollment) return res.status(403).json({ error: 'Not enrolled' });
  db.prepare('INSERT OR REPLACE INTO lesson_progress (user_id, lesson_id, completed, completed_at) VALUES (?, ?, 1, ?)').run(req.user.id, req.params.id, new Date().toISOString());
  const totalLessons = db.prepare('SELECT COUNT(*) as count FROM lessons WHERE course_id = ?').get(lesson.course_id) as any;
  const completedLessons = db.prepare('SELECT COUNT(*) as count FROM lesson_progress lp JOIN lessons l ON lp.lesson_id = l.id WHERE lp.user_id = ? AND l.course_id = ? AND lp.completed = 1').get(req.user.id, lesson.course_id) as any;
  const progress = (completedLessons.count / totalLessons.count) * 100;
  db.prepare('UPDATE enrollments SET progress = ? WHERE user_id = ? AND course_id = ?').run(progress, req.user.id, lesson.course_id);
  res.json({ message: 'Lesson completed', progress });
});

app.get('/api/enrollments', authenticate, (req, res) => {
  const enrollments = db.prepare(`SELECT e.*, c.title, c.thumbnail, c.category, c.level, c.duration_hours FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE e.user_id = ? ORDER BY e.enrolled_at DESC`).all(req.user.id);
  res.json(enrollments);
});

// ============ ASSESSMENTS ROUTES ============

app.get('/api/assessments', authenticate, (req, res) => {
  const enrollments = db.prepare('SELECT course_id FROM enrollments WHERE user_id = ?').all(req.user.id) as any[];
  const courseIds = enrollments.map(e => e.course_id);
  if (courseIds.length === 0) return res.json([]);
  const assessments = db.prepare(`SELECT a.*, c.title as course_title, (SELECT score FROM quiz_results WHERE user_id = ? AND assessment_id = a.id ORDER BY attempted_at DESC LIMIT 1) as last_score FROM assessments a JOIN courses c ON a.course_id = c.id WHERE a.course_id IN (${courseIds.map(() => '?').join(',')})`).req.user.id, ...courseIds);
  res.json(assessments);
});

app.get('/api/assessments/:id', authenticate, (req, res) => {
  const assessment: any = db.prepare('SELECT a.*, c.title as course_title FROM assessments a JOIN courses c ON a.course_id = c.id WHERE a.id = ?').get(req.params.id);
  if (!assessment) return res.status(404).json({ error: 'Assessment not found' });
  const questions = db.prepare('SELECT id, question, options, points FROM quiz_questions WHERE assessment_id = ?').all(req.params.id);
  res.json({ ...assessment, questions: questions.map((q: any) => ({ ...q, options: JSON.parse(q.options) })) });
});

app.post('/api/assessments/:id/submit', authenticate, (req, res) => {
  const { answers } = req.body;
  const assessment: any = db.prepare('SELECT * FROM assessments WHERE id = ?').get(req.params.id);
  if (!assessment) return res.status(404).json({ error: 'Assessment not found' });
  const questions = db.prepare('SELECT * FROM quiz_questions WHERE assessment_id = ?').all(req.params.id);
  let totalPoints = 0, earnedPoints = 0;
  const gradedAnswers = [];
  for (const q of questions as any[]) {
    totalPoints += q.points;
    const userAnswer = answers[q.id];
    const isCorrect = userAnswer === q.correct_answer;
    if (isCorrect) earnedPoints += q.points;
    gradedAnswers.push({ questionId: q.id, correct: isCorrect, earnedPoints: isCorrect ? q.points : 0 });
  }
  const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
  const passed = score >= assessment.passing_score;
  db.prepare('INSERT INTO quiz_results (user_id, assessment_id, score, passed, total_points, earned_points) VALUES (?, ?, ?, ?, ?, ?)')
    .run(req.user.id, req.params.id, score, passed ? 1 : 0, totalPoints, earnedPoints);
  db.prepare('UPDATE users SET points = points + ? WHERE id = ?').run(Math.floor(score), req.user.id);
  res.json({ score, passed, passingScore: assessment.passing_score, totalPoints, earnedPoints, gradedAnswers });
});

// ============ AI BUDDY ROUTES ============

app.post('/api/buddy/chat', authenticate, (req, res) => {
  const { message, language = 'en' } = req.body;
  // Deterministic AI-like responses (placeholder for real LLM)
  const responses: any = {
    en: {
      greeting: ["Hello! I'm your learning buddy. How can I help you today?", "Hi there! Ready to learn something new?", "Hey! What's on your mind today?"],
      roadmap: ["Great question about your roadmap! Based on your progress, I'd recommend focusing on the next module. Let me show you what to do next.", "Looking at your roadmap, you're making good progress! The next step would be to complete the current module's tasks."],
      stuck: ["Don't worry, everyone gets stuck sometimes! Let me help you find a solution. Have you tried breaking down the problem into smaller parts?", "It's okay to feel stuck. Take a break and come back with fresh eyes. Sometimes the answer is simpler than it seems!"],
      encouragement: ["You're doing amazing! Keep up the great work!", "Every step forward is progress. You've got this!", "Your dedication is inspiring. Keep going!"],
      default: ["That's an interesting question! Let me help you with that. Could you tell me more about what you're working on?", "I understand! Here's what I'd suggest for your situation."]
    },
    hi: {
      greeting: ["Namaste! Main aapka learning buddy hoon. Aaj kaise help kar sakta hoon?", "Hi! Naye cheezein seekhne ke liye taiyar ho?", "Kya chal raha hai aaj?"],
      roadmap: ["Roadmap ke baare mein bahut accha sawaal! Aapki progress dekhte hue, main recommend karunga next module pe focus karna.", "Aapki roadmap dekhiye, aap bahut accha progress kar rahe ho! Next step current module ke tasks complete karna hoga."],
      stuck: ["Par worry mat karo, sabko kabhi na kabhi stuck hota hai! Main help karunga. Problem ko chote parts mein divide karne try kiya?", "Stuck feel karna normal hai. Break lo aur fresh mind se wapas aao. Kabhi kabhi answer simple hota hai!"],
      encouragement: ["Aap bahut amazing kar rahe ho! Yeh momentum rakhho!", "Har step progress hai. Aap kar sakte ho!", "Aapki dedication inspiring hai. Jari rakhho!"],
      default: ["Interesting sawaal! Help karunga. Aur batao ki kaam kya chal raha hai?", "Samjha! Suggestion yeh rhaa..."]
    }
  };

  const lang = language === 'hi' ? 'hi' : 'en';
  const msg = message.toLowerCase();
  let responseType = 'default';
  
  if (msg.includes('hi') || msg.includes('hello') || msg.includes('hey') || msg.includes('namaste')) {
    responseType = 'greeting';
  } else if (msg.includes('roadmap') || msg.includes('next') || msg.includes('what should') || msg.includes('kya karna')) {
    responseType = 'roadmap';
  } else if (msg.includes('stuck') || msg.includes('help') || msg.includes('difficult') || msg.includes('muskil')) {
    responseType = 'stuck';
  } else if (msg.includes('good') || msg.includes('great') || msg.includes('thanks') || msg.includes('shukriya')) {
    responseType = 'encouragement';
  }

  const options = responses[lang][responseType];
  const response = options[Math.floor(Math.random() * options.length)];
  
  res.json({ 
    response, 
    suggestions: ['Tell me about my roadmap progress', 'What should I learn next?', 'I need help with a concept'],
    language: lang
  });
});

// ============ LEADERBOARD ROUTES ============

app.get('/api/leaderboard', (req, res) => {
  const leaderboard = db.prepare(`SELECT id, name, avatar, points, streak FROM users WHERE role = 'student' ORDER BY points DESC LIMIT 20`).all();
  res.json(leaderboard);
});

app.get('/api/leaderboard/me', authenticate, (req, res) => {
  const user: any = db.prepare('SELECT id, name, avatar, points, streak FROM users WHERE id = ?').get(req.user.id);
  const rank = db.prepare('SELECT COUNT(*) as count FROM users WHERE points > (SELECT points FROM users WHERE id = ?) AND role = ?').get(req.user.id, 'student') as any;
  res.json({ ...user, rank: rank.count + 1 });
});

// ============ INTERNSHIP ROUTES ============

app.get('/api/internships', (req, res) => {
  const { level, type, search } = req.query;
  let query = 'SELECT * FROM internships WHERE is_active = 1';
  const params: any[] = [];
  if (level && level !== 'all') { query += ' AND required_level = ?'; params.push(level); }
  if (type) { query += ' AND type = ?'; params.push(type); }
  if (search) { query += ' AND (title LIKE ? OR company_name LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  query += ' ORDER BY created_at DESC';
  const internships = db.prepare(query).all(...params);
  res.json(internships.map((i: any) => ({ ...i, skills: i.skills ? i.skills.split(',') : [] })));
});

app.get('/api/internships/:id', (req, res) => {
  const internship: any = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.params.id);
  if (!internship) return res.status(404).json({ error: 'Internship not found' });
  res.json({ ...internship, skills: internship.skills ? internship.skills.split(',') : [] });
});

app.post('/api/internships/:id/apply', authenticate, (req, res) => {
  const internship: any = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.params.id);
  if (!internship) return res.status(404).json({ error: 'Internship not found' });
  const existing = db.prepare('SELECT * FROM internship_applications WHERE internship_id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (existing) return res.status(400).json({ error: 'Already applied' });
  db.prepare('INSERT INTO internship_applications (internship_id, user_id) VALUES (?, ?)').run(req.params.id, req.user.id);
  res.status(201).json({ message: 'Application submitted successfully' });
});

// ============ COMPANY ROUTES ============

app.get('/api/companies', (req, res) => {
  const companies = db.prepare('SELECT * FROM companies ORDER BY is_hiring DESC, name ASC').all();
  res.json(companies.map((c: any) => ({ ...c, hiring_roles: JSON.parse(c.hiring_roles || '[]') })));
});

app.get('/api/companies/:id', (req, res) => {
  const company: any = db.prepare('SELECT * FROM companies WHERE id = ?').get(req.params.id);
  if (!company) return res.status(404).json({ error: 'Company not found' });
  res.json({ ...company, hiring_roles: JSON.parse(company.hiring_roles || '[]') });
});

// ============ EVENT ROUTES ============

app.get('/api/events', (req, res) => {
  const { city, month, type } = req.query;
  let query = 'SELECT * FROM events WHERE is_published = 1';
  const params: any[] = [];
  if (city) { query += ' AND city = ?'; params.push(city); }
  if (type) { query += ' AND type = ?'; params.push(type); }
  if (month) { query += ' AND date LIKE ?'; params.push(`%${month}%`); }
  query += ' ORDER BY date ASC';
  const events = db.prepare(query).all(...params);
  res.json(events);
});

app.get('/api/events/cities', (req, res) => {
  const cities = db.prepare('SELECT DISTINCT city FROM events WHERE is_published = 1').all();
  res.json(cities.map((c: any) => c.city));
});

// ============ REWARD ROUTES ============

app.get('/api/rewards', (req, res) => {
  const rewards = db.prepare('SELECT * FROM rewards WHERE is_active = 1 ORDER BY points_required ASC').all();
  res.json(rewards);
});

app.get('/api/rewards/leaderboard', (req, res) => {
  const topUsers = db.prepare('SELECT id, name, avatar, points FROM users WHERE role = ? ORDER BY points DESC LIMIT 10').all('student');
  res.json(topUsers);
});

// ============ SOFT SKILLS ROUTES ============

app.get('/api/soft-skills', (req, res) => {
  const skills = db.prepare('SELECT * FROM soft_skills WHERE is_published = 1 ORDER BY created_at DESC').all();
  res.json(skills);
});

app.get('/api/soft-skills/:id', (req, res) => {
  const skill: any = db.prepare('SELECT * FROM soft_skills WHERE id = ?').get(req.params.id);
  if (!skill) return res.status(404).json({ error: 'Skill not found' });
  const lessons = db.prepare('SELECT * FROM soft_skill_lessons WHERE skill_id = ? ORDER BY order_index').all(req.params.id);
  res.json({ ...skill, lessons });
});

// ============ USER ROUTES ============

app.get('/api/users', authenticate, requireRole('admin'), (req, res) => {
  const users = db.prepare('SELECT id, email, name, role, avatar, bio, college_id_verified, points, created_at FROM users ORDER BY created_at DESC').all();
  res.json(users);
});

app.put('/api/users/:id', authenticate, (req, res) => {
  if (req.user.id !== parseInt(req.params.id) && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' });
  }
  const { name, bio, avatar, college_id, college_id_verified, role } = req.body;
  const fields: string[] = [], params: any[] = [];
  if (name) { fields.push('name = ?'); params.push(name); }
  if (bio !== undefined) { fields.push('bio = ?'); params.push(bio); }
  if (avatar) { fields.push('avatar = ?'); params.push(avatar); }
  if (college_id !== undefined) { fields.push('college_id = ?'); params.push(college_id); }
  if (college_id_verified !== undefined && req.user.role === 'admin') { fields.push('college_id_verified = ?'); params.push(college_id_verified); }
  if (role !== undefined && req.user.role === 'admin') { fields.push('role = ?'); params.push(role); }
  if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });
  params.push(req.params.id);
  db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...params);
  res.json({ message: 'User updated' });
});

app.get('/api/stats', authenticate, (req, res) => {
  if (req.user.role === 'student') {
    const enrollments = db.prepare('SELECT COUNT(*) as count, AVG(progress) as avg_progress FROM enrollments WHERE user_id = ?').get(req.user.id) as any;
    const quizResults = db.prepare('SELECT AVG(score) as avg_score, COUNT(*) as total FROM quiz_results WHERE user_id = ?').get(req.user.id) as any;
    const roadmap = db.prepare('SELECT COUNT(*) as count, SUM(points_earned) as total_points FROM user_roadmap_progress WHERE user_id = ?').get(req.user.id) as any;
    res.json({ enrolledCourses: enrollments.count || 0, avgProgress: enrollments.avg_progress || 0, avgQuizScore: quizResults.avg_score || 0, quizzesTaken: quizResults.total || 0, roadmapsStarted: roadmap.count || 0, roadmapPoints: roadmap.total_points || 0 });
  } else if (req.user.role === 'teacher') {
    const courses = db.prepare('SELECT COUNT(*) as count FROM courses WHERE teacher_id = ?').get(req.user.id) as any;
    const enrollments = db.prepare('SELECT COUNT(*) as count FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE c.teacher_id = ?').get(req.user.id) as any;
    res.json({ totalCourses: courses.count || 0, totalEnrollments: enrollments.count || 0 });
  } else {
    const users = db.prepare('SELECT COUNT(*) as count FROM users').get() as any;
    const courses = db.prepare('SELECT COUNT(*) as count FROM courses').get() as any;
    const enrollments = db.prepare('SELECT COUNT(*) as count FROM enrollments').get() as any;
    res.json({ totalUsers: users.count || 0, totalCourses: courses.count || 0, totalEnrollments: enrollments.count || 0 });
  }
});

// ============ HEALTH CHECK ============

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/docs', (req, res) => {
  res.json({ name: 'EDUROUTE API', version: '1.0.0', endpoints: [
    { path: '/api/auth/*', description: 'Authentication routes' },
    { path: '/api/courses/*', description: 'Course management' },
    { path: '/api/roadmaps/*', description: 'Learning roadmaps' },
    { path: '/api/assessments/*', description: 'Quiz and assessments' },
    { path: '/api/enrollments/*', description: 'User enrollments' },
    { path: '/api/users/*', description: 'User management' },
    { path: '/api/buddy/*', description: 'AI Buddy chat' },
    { path: '/api/leaderboard/*', description: 'Leaderboard' },
    { path: '/api/internships/*', description: 'Internship listings' },
    { path: '/api/events/*', description: 'Events' },
    { path: '/api/rewards/*', description: 'Rewards' },
    { path: '/api/companies/*', description: 'Company profiles' },
    { path: '/api/soft-skills/*', description: 'Soft skills' },
  ]});
});

app.listen(PORT, () => {
  console.log(`🚀 EDUROUTE API Server running on http://localhost:${PORT}`);
  console.log(`📚 API docs available at http://localhost:${PORT}/api/docs`);
});
