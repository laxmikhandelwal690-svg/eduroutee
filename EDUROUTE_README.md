# EDUROUTE - Smart Education Platform

A production-ready full-stack smart education platform with roadmaps, assessments, AI buddy, internships, and more.

## 🏗️ Architecture

```
eduroute/
├── apps/
│   ├── web/              # Next.js 14 frontend (App Router)
│   │   ├── src/
│   │   │   ├── app/      # Next.js App Router pages
│   │   │   ├── components/
│   │   │   │   ├── ui/   # Reusable UI components
│   │   │   │   ├── three/ # 3D components
│   │   │   │   └── *.tsx  # Feature components
│   │   │   ├── contexts/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   └── types/
│   │   └── public/
│   └── api/              # Express.js backend
│       ├── src/
│       │   ├── controllers/
│       │   ├── middleware/
│       │   ├── models/
│       │   ├── routes/
│       │   ├── services/
│       │   └── utils/
│       └── uploads/      # File uploads directory
├── packages/
│   └── shared/           # Shared types & Zod schemas
├── docker-compose.yml
├── Dockerfile.api
├── Dockerfile.web
└── README.md
```

## 🚀 Quick Start (Development)

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- MongoDB (via Docker or local)

### Option 1: Full Stack with Docker

```bash
# Clone and navigate to project
cd eduroute

# Start all services (MongoDB + API + Web)
docker-compose up --build

# Services will be available at:
# - Web: http://localhost:3000
# - API: http://localhost:5000
# - MongoDB: localhost:27017
```

### Option 2: Local Development

```bash
# Terminal 1: Start MongoDB with Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Terminal 2: Start Backend API
cd apps/api
npm install
cp .env.example .env
npm run dev

# Terminal 3: Start Frontend
cd apps/web
npm install
cp .env.example .env.local
npm run dev
```

## 📋 Available Scripts

### Backend (apps/api)
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run seed         # Seed database with demo data
npm run test         # Run unit tests
```

### Frontend (apps/web)
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
```

## 🔐 Authentication Flow

1. **Signup**: `/signup` → Create account with email/password
2. **OTP Verify**: `/verify-otp` → 6-digit code sent to email (stored in DB)
3. **College ID**: `/verify-college` → Upload college ID (admin verification pending)
4. **Dashboard**: Access granted after verification

### JWT Tokens
- Access Token: 15 minutes expiry
- Refresh Token: 7 days expiry (stored in httpOnly cookie)

## 📱 Pages & Routes

### Public Routes
| Route | Description |
|-------|-------------|
| `/` | Landing page with 3D hero, features showcase |
| `/signup` | User registration |
| `/login` | User login |
| `/verify-otp` | Email OTP verification |
| `/verify-college` | College ID upload |
| `/roadmaps` | Browse career roadmaps |
| `/roadmaps/[role]` | Roadmap detail with modules/tasks |
| `/assessments` | Available skill assessments |
| `/assessments/[id]` | Take an assessment |
| `/assessments/[id]/results` | View assessment results |
| `/internships` | Browse internships |
| `/companies/[id]` | Company profile with culture videos |
| `/events` | Events listing with city/month filters |
| `/co-curricular` | Co-curricular activities |
| `/soft-skills` | Soft skills lessons |

### Protected Routes (Requires Auth)
| Route | Description |
|-------|-------------|
| `/dashboard` | User dashboard with progress overview |
| `/leaderboard` | Points-based ranking system |
| `/rewards` | Rewards and achievements |
| `/buddy` | AI Buddy chatbot for guidance |
| `/admin` | Admin panel (admin role only) |
| `/profile` | User profile settings |

## 🎯 Features

### Learning & Roadmaps
- Browse career paths: Frontend Dev, Backend Dev, Data Analyst, Cybersecurity, UI/UX
- Step-by-step modules with tasks and progress tracking
- Gamified levels: Beginner → Intermediate → Pro
- Embedded video placeholders
- Completion checklists

### Assessments & Analytics
- Weekly tests and course-wise assessments
- Multiple choice questions
- Score analytics and trend charts
- Points awarded for attempts

### AI Buddy Chat
- Multilingual UI toggle (English/Hinglish)
- Contextual guidance based on:
  - Roadmap progress
  - Test scores
  - Skill gaps identified
- Deterministic responses (LLM integration ready)

### Career & Internships
- Skill-based and level-based internship listings
- Company profiles with culture videos
- Direct hiring CTA
- Application tracking

### Events & Growth
- City-wise and month-wise event filters
- Co-curricular activities
- Soft skills module with mini-assessments

### Gamification
- Points system for:
  - Roadmap completion
  - Assessment scores
  - Daily activity
- Leaderboard ranking
- Rewards and achievements

## 🛠️ API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/verify-otp` | Verify email OTP |
| POST | `/api/auth/resend-otp` | Resend OTP |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get current user |
| PUT | `/api/users/me` | Update profile |
| POST | `/api/users/college-verify` | Upload college ID |
| GET | `/api/users/progress` | Get user progress |

### Roadmaps
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/roadmaps` | List all roadmaps |
| GET | `/api/roadmaps/:role` | Get roadmap details |
| POST | `/api/roadmaps/:role/progress` | Update task progress |

### Assessments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/assessments` | List assessments |
| GET | `/api/assessments/:id` | Get assessment details |
| POST | `/api/assessments/:id/attempt` | Submit attempt |
| GET | `/api/assessments/:id/results` | Get user results |

### Internships & Companies
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/internships` | List internships |
| GET | `/api/companies` | List companies |
| GET | `/api/companies/:id` | Get company details |
| POST | `/api/internships/:id/apply` | Apply to internship |

### Buddy AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/buddy/chat` | Send message to AI advisor |

### Leaderboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/leaderboard` | Get top users by points |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/verifications` | List pending verifications |
| POST | `/api/admin/verify/:userId` | Approve college verification |
| POST | `/api/admin/roadmaps` | Create/Update roadmap |

## 🗄️ Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String ("student" | "admin"),
  collegeIdUrl: String,
  collegeVerified: Boolean,
  collegeVerifyStatus: String ("pending" | "verified" | "rejected"),
  emailVerified: Boolean,
  points: Number,
  level: String ("beginner" | "intermediate" | "pro"),
  language: String ("en" | "hi"),
  roadmapProgress: Map<roleId, {completedTasks: [], currentModule: Number}>,
  createdAt: Date,
  updatedAt: Date
}
```

### OTPs Collection
```javascript
{
  _id: ObjectId,
  email: String,
  code: String,
  expiresAt: Date,
  createdAt: Date
}
```

### Roadmaps Collection
```javascript
{
  _id: ObjectId,
  roleId: String,
  title: String,
  description: String,
  icon: String,
  modules: [{
    id: Number,
    title: String,
    tasks: [{
      id: Number,
      title: String,
      type: String ("video" | "article" | "quiz" | "project"),
      resourceUrl: String,
      duration: String
    }]
  }],
  level: String
}
```

### Assessments Collection
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  category: String,
  questions: [{
    id: Number,
    question: String,
    options: [String],
    correctAnswer: Number
  }],
  timeLimit: Number (minutes),
  passingScore: Number
}
```

### Attempts Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  assessmentId: ObjectId,
  score: Number,
  answers: [Number],
  completedAt: Date
}
```

### Internships Collection
```javascript
{
  _id: ObjectId,
  title: String,
  company: ObjectId,
  description: String,
  skills: [String],
  level: String,
  duration: String,
  stipend: String,
  locations: [String],
  applyUrl: String,
  status: String ("active" | "closed")
}
```

### Companies Collection
```javascript
{
  _id: ObjectId,
  name: String,
  logo: String,
  description: String,
  culture: String,
  cultureVideos: [String],
  website: String,
  industry: String,
  size: String
}
```

### Events Collection
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  date: Date,
  city: String,
  month: String,
  category: String,
  imageUrl: String,
  registerUrl: String
}
```

## 🔧 Environment Variables

### Backend (apps/api/.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eduroute
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### Frontend (apps/web/.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🧪 Testing

### Unit Tests
```bash
cd apps/api
npm run test
```

### E2E Smoke Tests (Manual)
1. ✅ Sign up new user
2. ✅ Verify OTP
3. ✅ Upload college ID
4. ✅ Browse roadmaps
5. ✅ Start roadmap module
6. ✅ Take assessment
7. ✅ Check leaderboard
8. ✅ Chat with Buddy
9. ✅ Browse internships
10. ✅ Apply to internship

## 🏆 Gamification Points

| Action | Points |
|--------|--------|
| Complete a task | 10 |
| Complete a module | 50 |
| Complete a roadmap | 200 |
| Pass assessment (first try) | 100 |
| Pass assessment (retry) | 50 |
| Daily login | 5 |
| Daily streak bonus | +10/day |

## 🎨 Design System

### Colors
- Primary: `#6366f1` (Indigo)
- Secondary: `#8b5cf6` (Purple)
- Accent: `#06b6d4` (Cyan)
- Success: `#10b981`
- Warning: `#f59e0b`
- Error: `#ef4444`
- Background: `#0f172a` (Dark)
- Surface: `#1e293b`
- Text Primary: `#f8fafc`
- Text Secondary: `#94a3b8`

### Typography
- Headings: Inter (700, 600)
- Body: Inter (400, 500)
- Monospace: JetBrains Mono (code)

### 3D Elements
- Hero: Animated mesh gradient orb
- Cards: Subtle floating animations
- Interactive hover effects

## 📄 License

MIT License - Feel free to use this for your projects.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- [Framer Motion](https://www.framer.com/motion/)
- [TailwindCSS](https://tailwindcss.com)
- [Express.js](https://expressjs.com)
- [MongoDB](https://www.mongodb.com)
