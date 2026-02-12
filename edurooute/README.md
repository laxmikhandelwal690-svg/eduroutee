# EDUROUTE - Smart Education Platform

A production-ready full-stack education platform with modern UI/UX, interactive 3D elements, and comprehensive learning features.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Docker)
- npm or yarn

### Installation

1. **Install dependencies:**
```bash
cd apps/api && npm install
cd ../web && npm install
```

2. **Configure environment:**
```bash
cp apps/api/.env.example apps/api/.env
cp web/.env.example web/.env.local
```

3. **Start MongoDB (Docker):**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

4. **Start Backend:**
```bash
cd apps/api && npm run dev
```

5. **Start Frontend:**
```bash
cd web && npm run dev
```

### Docker Compose (Recommended)
```bash
docker-compose up -d
```

## 📱 Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| API Docs | http://localhost:5000/api/docs |
| MongoDB | localhost:27017 |

## 🔐 Default Users (after seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@edurooute.com | admin123 |
| Teacher | teacher@edurooute.com | teacher123 |
| Student | student@edurooute.com | student123 |

## 🛠️ Tech Stack

### Frontend (web)
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion (animations)
- Lucide React (icons)

### Backend (api)
- Node.js + Express.js
- TypeScript
- MongoDB + Mongoose
- JWT Authentication
- Zod (validation)

## 📄 API Endpoints

### Authentication
```
POST /api/auth/register     - Register user
POST /api/auth/login       - Login user
POST /api/auth/refresh     - Refresh token
POST /api/auth/verify-email - Verify email OTP
GET  /api/auth/me          - Get current user
POST /api/auth/logout      - Logout
```

### Courses
```
GET    /api/courses              - List courses
GET    /api/courses/:id          - Get course details
POST   /api/courses              - Create course (teacher)
POST   /api/courses/:id/enroll   - Enroll in course
```

### More
```
GET /api/leaderboard        - Get leaderboard
GET /api/internships        - List internships
GET /api/events             - List events
GET /api/rewards            - List rewards
GET /api/companies          - List companies
GET /api/soft-skills        - List soft skills
```

## 📝 Features

### Authentication & Onboarding
- [x] Email/password registration and login
- [x] OTP email verification
- [x] JWT with refresh tokens
- [x] Role-based access (student/teacher/admin)

### Learning & Roadmaps
- [x] Browse job roles (Frontend, Backend, Data Analyst, etc.)
- [x] Step-by-step roadmaps with modules/tasks
- [x] Gamified levels (Beginner → Intermediate → Pro)
- [x] Progress tracking per user

### Assessments
- [x] Course-wise tests
- [x] MCQ questions with scoring
- [x] Results with analytics

### AI Buddy Chatbot
- [x] Chat interface
- [x] Multilingual UI toggle (English/Hinglish)
- [x] Deterministic responses (LLM placeholder)

### Motivation & Rewards
- [x] Leaderboard (rank by points)
- [x] Top performers list
- [x] Reward cards

### Career & Industry Connect
- [x] Internship listings with filters
- [x] Company pages with culture videos
- [x] Direct hiring CTA

### Events & Personal Growth
- [x] Events list with city/month filters
- [x] Co-curricular activities
- [x] Soft skills module

### Admin Panel
- [x] Manage users, courses, roadmaps, events

## 🎨 Design System

### Colors
- Primary: `#6366f1` (Indigo-500)
- Secondary: `#10b981` (Emerald-500)
- Accent: `#f59e0b` (Amber-500)
- Background: `#0f172a` (Slate-900)
- Surface: `#1e293b` (Slate-800)

### Typography
- Headings: Outfit (700 weight)
- Body: Outfit (400 weight)

### Effects
- Glassmorphism: `backdrop-blur-xl`, semi-transparent backgrounds
- Glow: Box shadows with primary color
- Animations: Framer Motion transitions

## 📄 License

MIT License
