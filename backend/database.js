import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'edurooute.db');

const db = new Database(dbPath);

// Enable foreign keys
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
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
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
`);

// Seed data function
export function seedDatabase() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  
  if (userCount.count > 0) {
    console.log('Database already seeded');
    return;
  }

  console.log('Seeding database...');

  // Create users
  const hashedPassword = bcrypt.hashSync('password123', 10);
  
  const insertUser = db.prepare(`
    INSERT INTO users (email, password, name, role, avatar, bio) 
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const users = [
    ['admin@edurooute.com', hashedPassword, 'Admin User', 'admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', 'Platform administrator'],
    ['teacher@edurooute.com', hashedPassword, 'Sarah Mitchell', 'teacher', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', 'Senior Software Engineer with 10+ years experience. Passionate about teaching web development.'],
    ['teacher2@edurooute.com', hashedPassword, 'Dr. James Chen', 'teacher', 'https://api.dicebear.com/7.x/avataaars/svg?seed=james', 'PhD in Computer Science. AI/ML researcher and educator.'],
    ['student@edurooute.com', hashedPassword, 'Alex Johnson', 'student', 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', 'Aspiring full-stack developer'],
    ['student2@edurooute.com', hashedPassword, 'Emily Davis', 'student', 'https://api.dicebear.com/7.x/avataaars/svg?seed=emily', 'UX Design enthusiast learning to code'],
  ];

  users.forEach(u => insertUser.run(...u));

  // Create courses
  const insertCourse = db.prepare(`
    INSERT INTO courses (title, description, thumbnail, teacher_id, category, level, price, duration_hours, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const courses = [
    {
      title: 'Complete Web Development Bootcamp 2024',
      description: 'Master HTML, CSS, JavaScript, React, Node.js, and more. Build real-world projects from scratch and become a full-stack developer.',
      thumbnail: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
      teacher_id: 2,
      category: 'Web Development',
      level: 'beginner',
      price: 99.99,
      duration_hours: 48,
      is_published: 1
    },
    {
      title: 'Advanced React Patterns & Performance',
      description: 'Take your React skills to the next level with advanced patterns, performance optimization, and state management strategies.',
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
      teacher_id: 2,
      category: 'Web Development',
      level: 'advanced',
      price: 149.99,
      duration_hours: 24,
      is_published: 1
    },
    {
      title: 'Machine Learning Fundamentals with Python',
      description: 'Learn the core concepts of machine learning, build predictive models, and understand neural networks with practical examples.',
      thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=80',
      teacher_id: 3,
      category: 'Data Science',
      level: 'intermediate',
      price: 129.99,
      duration_hours: 36,
      is_published: 1
    },
    {
      title: 'UI/UX Design Masterclass',
      description: 'Design beautiful user interfaces and experiences. Learn Figma, design principles, and create a professional portfolio.',
      thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
      teacher_id: 3,
      category: 'Design',
      level: 'beginner',
      price: 79.99,
      duration_hours: 28,
      is_published: 1
    },
    {
      title: 'Python for Data Analysis',
      description: 'Analyze data like a pro using Python, Pandas, NumPy, and visualization libraries. Real-world datasets and projects.',
      thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=80',
      teacher_id: 3,
      category: 'Data Science',
      level: 'intermediate',
      price: 89.99,
      duration_hours: 20,
      is_published: 1
    },
    {
      title: 'DevOps & Cloud Computing',
      description: 'Master Docker, Kubernetes, AWS, and CI/CD pipelines. Deploy and scale applications like a professional DevOps engineer.',
      thumbnail: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=80',
      teacher_id: 2,
      category: 'DevOps',
      level: 'advanced',
      price: 159.99,
      duration_hours: 32,
      is_published: 1
    },
  ];

  courses.forEach(c => {
    insertCourse.run(c.title, c.description, c.thumbnail, c.teacher_id, c.category, c.level, c.price, c.duration_hours, c.is_published);
  });

  // Create lessons for Web Development course
  const insertLesson = db.prepare(`
    INSERT INTO lessons (course_id, title, content, video_url, order_index, duration_minutes)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const webDevLessons = [
    { title: 'Introduction to Web Development', content: 'Welcome to the course! In this lesson, we will cover the basics of web development and what you will learn.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 1, duration_minutes: 15 },
    { title: 'HTML Fundamentals', content: 'Learn the building blocks of web pages with HTML. Understand semantic HTML, forms, and accessibility.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 2, duration_minutes: 45 },
    { title: 'CSS Styling Essentials', content: 'Master CSS selectors, properties, and the box model. Create beautiful layouts with flexbox and grid.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 3, duration_minutes: 60 },
    { title: 'JavaScript Basics', content: 'Get started with JavaScript. Variables, functions, loops, and DOM manipulation fundamentals.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 4, duration_minutes: 75 },
    { title: 'Building Interactive Forms', content: 'Create forms with validation and user feedback. Handle form submission with JavaScript.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 5, duration_minutes: 40 },
    { title: 'Responsive Design', content: 'Make your websites look great on all devices. Media queries, mobile-first design, and responsive frameworks.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 6, duration_minutes: 50 },
    { title: 'CSS Animations', content: 'Add life to your websites with CSS animations, transitions, and keyframes.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 7, duration_minutes: 35 },
    { title: 'JavaScript ES6+ Features', content: 'Modern JavaScript features including arrow functions, destructuring, async/await, and more.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 8, duration_minutes: 55 },
    { title: 'DOM Manipulation Deep Dive', content: 'Advanced DOM manipulation techniques, event handling, and performance optimization.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 9, duration_minutes: 60 },
    { title: 'Fetch API & HTTP', content: 'Make HTTP requests with the Fetch API. Work with REST APIs and handle JSON data.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 10, duration_minutes: 45 },
  ];

  webDevLessons.forEach(l => {
    insertLesson.run(1, l.title, l.content, l.video_url, l.order_index, l.duration_minutes);
  });

  // Lessons for React course
  const reactLessons = [
    { title: 'React Fundamentals', content: 'Introduction to React components, JSX, and the virtual DOM.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 1, duration_minutes: 40 },
    { title: 'Props & State', content: 'Understanding component communication and state management basics.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 2, duration_minutes: 50 },
    { title: 'Hooks Deep Dive', content: 'Master useState, useEffect, useContext, and custom hooks.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 3, duration_minutes: 70 },
    { title: 'Performance Optimization', content: 'useMemo, useCallback, React.memo, and code splitting.', video_url: 'https://www.youtube.com/embed/MuM2oJ4Rk7E', order_index: 4, duration_minutes: 55 },
  ];

  reactLessons.forEach(l => {
    insertLesson.run(2, l.title, l.content, l.video_url, l.order_index, l.duration_minutes);
  });

  // Create assessments
  const insertAssessment = db.prepare(`
    INSERT INTO assessments (course_id, title, description, passing_score)
    VALUES (?, ?, ?, ?)
  `);

  insertAssessment.run(1, 'Web Development Fundamentals Quiz', 'Test your knowledge of HTML, CSS, and JavaScript basics.', 70);
  insertAssessment.run(2, 'React Advanced Concepts Quiz', 'Challenge yourself with advanced React patterns and performance questions.', 75);

  // Create quiz questions
  const insertQuestion = db.prepare(`
    INSERT INTO quiz_questions (assessment_id, question, options, correct_answer, points)
    VALUES (?, ?, ?, ?, ?)
  `);

  const quiz1Questions = [
    { question: 'What does HTML stand for?', options: JSON.stringify(['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlink Text Management Language']), correct_answer: 0, points: 1 },
    { question: 'Which CSS property is used to change text color?', options: JSON.stringify(['font-color', 'text-color', 'color', 'foreground-color']), correct_answer: 2, points: 1 },
    { question: 'What is the correct way to declare a JavaScript variable?', options: JSON.stringify(['variable x = 5', 'let x = 5', 'v x = 5', 'var: x = 5']), correct_answer: 1, points: 1 },
    { question: 'Which HTML tag is used for the largest heading?', options: JSON.stringify(['<heading>', '<h6>', '<h1>', '<head>']), correct_answer: 2, points: 1 },
    { question: 'What does CSS stand for?', options: JSON.stringify(['Creative Style Sheets', 'Cascading Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets']), correct_answer: 1, points: 1 },
  ];

  quiz1Questions.forEach(q => {
    insertQuestion.run(1, q.question, q.options, q.correct_answer, q.points);
  });

  const quiz2Questions = [
    { question: 'What hook is used for side effects in React?', options: JSON.stringify(['useState', 'useEffect', 'useContext', 'useReducer']), correct_answer: 1, points: 1 },
    { question: 'What is the purpose of React.memo?', options: JSON.stringify(['To create memoized values', 'To prevent unnecessary re-renders', 'To manage state', 'To handle forms']), correct_answer: 1, points: 1 },
    { question: 'Which hook is best for complex state logic?', options: JSON.stringify(['useState', 'useEffect', 'useReducer', 'useMemo']), correct_answer: 2, points: 1 },
  ];

  quiz2Questions.forEach(q => {
    insertQuestion.run(2, q.question, q.options, q.correct_answer, q.points);
  });

  // Create enrollments
  const insertEnrollment = db.prepare(`
    INSERT INTO enrollments (user_id, course_id, progress)
    VALUES (?, ?, ?)
  `);

  insertEnrollment.run(4, 1, 60);  // Alex enrolled in Web Development course
  insertEnrollment.run(4, 2, 25);  // Alex enrolled in React course
  insertEnrollment.run(5, 1, 100); // Emily completed Web Development
  insertEnrollment.run(5, 3, 40);  // Emily in ML course

  // Create lesson progress
  const insertLessonProgress = db.prepare(`
    INSERT INTO lesson_progress (user_id, lesson_id, completed, completed_at)
    VALUES (?, ?, ?, ?)
  `);

  // Alex completed first 6 lessons of Web Development course
  for (let i = 1; i <= 6; i++) {
    insertLessonProgress.run(4, i, 1, new Date().toISOString());
  }

  // Emily completed all lessons of Web Development
  for (let i = 1; i <= 10; i++) {
    insertLessonProgress.run(5, i, 1, new Date().toISOString());
  }

  // Create reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (user_id, course_id, rating, comment)
    VALUES (?, ?, ?, ?)
  `);

  insertReview.run(4, 1, 5, 'Excellent course! Sarah explains everything so clearly. The projects are really helpful.');
  insertReview.run(5, 1, 5, 'Best web development course I have taken. Highly recommended!');
  insertReview.run(4, 2, 4, 'Great advanced content, but could use more practical examples.');

  console.log('Database seeded successfully!');
}

export default db;
