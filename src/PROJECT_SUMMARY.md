# 🎵 Harmony Hub - Project Summary

## Overview
Harmony Hub is a comprehensive, gamified music learning and event booking platform built with React, Tailwind CSS, and Supabase. The platform serves two distinct user types with role-based access control and features a complete authentication system including OAuth support.

## ✨ Key Features Implemented

### 🔐 Authentication & Authorization
- ✅ Email/password authentication
- ✅ Google OAuth integration (requires Supabase dashboard configuration)
- ✅ GitHub OAuth integration (requires Supabase dashboard configuration)
- ✅ Role-based access control (Musician vs Connector)
- ✅ Secure session management via Supabase Auth
- ✅ Protected routes based on user roles

### 👤 User Management
- ✅ User registration with role selection
- ✅ Profile creation and editing
- ✅ Avatar support
- ✅ Role-specific profile fields (instruments, bio, pitch for musicians)

### 🎮 Gamification System (Musicians)
- ✅ Experience Points (XP) system
- ✅ Dynamic leveling (100 XP per level)
- ✅ Rank progression (Novice → Adept → Virtuoso → Maestro)
- ✅ Badge system for achievements
- ✅ Streak tracking
- ✅ Global leaderboard with rankings
- ✅ Visual progress indicators

### 📚 Learning Center (Musicians)
- ✅ Structured lesson catalog
- ✅ Lessons organized by instrument and difficulty
- ✅ Lesson completion tracking
- ✅ XP rewards for completing lessons
- ✅ Challenge system with special rewards
- ✅ Badge unlocking through challenges
- ✅ Progress persistence

### 🏆 Leaderboard
- ✅ Global rankings by XP
- ✅ Top 3 podium display
- ✅ User stats (level, rank, instruments)
- ✅ Highlighted current user position
- ✅ Real-time XP tracking

### 🎪 Event System (Connectors)
- ✅ Event creation capability
- ✅ Event management dashboard
- ✅ Booking request system
- ✅ Booking status tracking (pending, accepted, rejected)
- ✅ Event-musician connection

### 💬 Messaging System (Backend Ready)
- ✅ Message sending endpoint
- ✅ Message retrieval
- ✅ User-to-user messaging structure
- ⏳ Frontend UI (planned)

### 🎨 UI/UX Design
- ✅ Dark mode-first design
- ✅ Vibrant purple accent color scheme
- ✅ Responsive layout (mobile, tablet, desktop)
- ✅ Modern card-based interface
- ✅ Smooth animations and transitions
- ✅ Custom scrollbar styling
- ✅ Toast notifications for user feedback
- ✅ Loading states and skeletons
- ✅ Empty state illustrations

## 🗄️ Database Architecture

### Collections (using Supabase KV Store)

**User Management:**
- `user:{userId}` - Core user data
- `musician:{userId}` - Musician-specific profile
- `connector:{userId}` - Connector-specific profile

**Learning System:**
- `lesson:{lessonId}` - Lesson content and metadata
- `challenge:{challengeId}` - Challenge definitions
- `progress:{userId}:{lessonId}` - Lesson completion tracking
- `userchallenge:{userId}:{challengeId}` - Challenge completion
- `badge:{userId}:{challengeId}:{timestamp}` - Earned badges

**Event System:**
- `event:{eventId}` - Event details
- `booking:{bookingId}` - Booking requests
- `message:{messageId}` - User messages

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS v4.0** - Styling framework
- **shadcn/ui** - Pre-built component library
- **Lucide React** - Icon system
- **Sonner** - Toast notifications
- **Motion/React** - Animations (available but not heavily used yet)

### Backend
- **Supabase Edge Functions** - Serverless backend
- **Hono** - Web framework for edge functions
- **Supabase Auth** - Authentication service
- **Supabase PostgreSQL** - Database (via KV store abstraction)

## 📁 Project Structure

```
/
├── App.tsx                          # Main app component with routing
├── contexts/
│   └── AuthContext.tsx             # Authentication context & hooks
├── components/
│   ├── Auth/
│   │   ├── LoginPage.tsx           # Login with email/OAuth
│   │   └── SignupPage.tsx          # Signup with role selection
│   ├── Navigation/
│   │   └── Navbar.tsx              # Role-based navigation
│   ├── Musician/
│   │   ├── Dashboard.tsx           # Musician home dashboard
│   │   ├── LearningCenter.tsx     # Lessons & challenges
│   │   └── Leaderboard.tsx        # Global rankings
│   ├── Connector/
│   │   └── Dashboard.tsx           # Event organizer dashboard
│   ├── Profile/
│   │   └── ProfilePage.tsx         # User profile management
│   └── ui/                          # shadcn/ui components
├── utils/
│   └── supabase/
│       ├── client.tsx              # Supabase client utilities
│       └── info.tsx                # Project credentials
├── supabase/
│   └── functions/
│       └── server/
│           ├── index.tsx           # Backend API server
│           └── kv_store.tsx        # Database utilities (protected)
└── styles/
    └── globals.css                 # Global styles & dark theme
```

## 🔌 API Endpoints

All endpoints are prefixed with `/make-server-5ca581c8`

### Authentication
- `POST /auth/signup` - Create new user with role

### User Management
- `GET /user/profile` - Get current user & role profile
- `PUT /user/profile` - Update user information
- `PUT /musician/profile` - Update musician profile

### Learning System
- `GET /lessons` - List all lessons
- `GET /lessons/:id` - Get lesson details
- `POST /lessons/:id/complete` - Complete lesson & earn XP
- `GET /challenges` - List all challenges
- `POST /challenges/:id/complete` - Complete challenge & earn badge
- `GET /progress` - Get user's learning progress

### Leaderboard
- `GET /leaderboard` - Get global rankings

### Musician Discovery
- `GET /musicians` - List all musicians
- `GET /musicians/:id` - Get musician profile

### Event Management
- `POST /events` - Create new event
- `GET /events` - List all events
- `GET /events/:id` - Get event details

### Booking System
- `POST /bookings` - Create booking request
- `GET /bookings` - Get user's bookings
- `PUT /bookings/:id` - Update booking status

### Messaging
- `POST /messages` - Send message
- `GET /messages` - Get user's messages

### Database
- `POST /seed` - Seed initial data (auto-runs on first load)

## 🎯 Current Features vs Planned

### ✅ Fully Implemented
- Complete authentication system
- Musician dashboard with gamification
- Learning center with lessons and challenges
- Global leaderboard
- Event organizer dashboard
- Profile management
- XP/leveling/ranking system
- Badge system
- Backend CRUD operations
- Role-based access control

### ⏳ Planned/In Development
- Networking Hub UI (backend ready)
- Event Discovery UI (backend ready)
- Booking Management UI (backend ready)
- Messages/Chat UI (backend ready)
- Visual skill tree
- Real-time notifications
- Advanced search and filters
- Video player integration
- Social features (follow, like, comment)

## 🚀 Quick Start

1. **Launch the app** - It will auto-seed the database with sample lessons
2. **Sign up** - Choose Musician or Event Organizer
3. **Complete profile** - Add your details and instruments
4. **Start learning** (Musicians) - Complete lessons to earn XP
5. **Create events** (Organizers) - Set up events and discover musicians

## 🔒 Security Features

- Secure password storage via Supabase Auth
- Email confirmation (auto-confirmed in development)
- JWT-based session tokens
- Protected API routes with authentication
- Role-based access control
- CORS configuration for API security
- Input validation on backend

## 📊 Sample Data

The platform auto-seeds with:
- **5 Lessons** across different instruments and difficulties
- **4 Challenges** with badge rewards
- XP ranging from 50-500 per activity
- Difficulty levels: Beginner, Intermediate, Advanced

## 🎨 Design Highlights

### Color Scheme
- **Primary Background**: Dark slate (950)
- **Accent**: Purple (600)
- **Secondary Accent**: Pink (for gradients)
- **Success**: Green
- **Warning**: Yellow
- **Error**: Red

### Typography
- Clean, modern sans-serif
- Hierarchical sizing
- Optimized for readability in dark mode

### Components
- Card-based layouts
- Gradient backgrounds for highlights
- Badge system for status indicators
- Progress bars for XP tracking
- Avatar components with fallbacks

## 💡 Innovation Highlights

1. **Dual-Role Platform** - Seamlessly serves both musicians and event organizers
2. **Gamification** - Makes learning music engaging and competitive
3. **Real-time Progress** - Instant XP updates and level-ups
4. **Flexible Database** - KV store allows rapid prototyping
5. **OAuth Integration** - Modern social login options
6. **Role-Based UI** - Different interfaces for different user types

## 🎓 Learning Resources

For OAuth setup:
- [Google OAuth Guide](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [GitHub OAuth Guide](https://supabase.com/docs/guides/auth/social-login/auth-github)

## 📝 Notes

- OAuth requires manual configuration in Supabase dashboard
- Database automatically seeds on first load
- All times are stored in ISO 8601 format
- XP formula: Level = floor(totalXP / 100) + 1
- Rank thresholds: 5, 10, 20 levels

---

**Built with ❤️ for musicians and event organizers worldwide** 🎵
