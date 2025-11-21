# Harmony Hub - Setup Instructions

## 🎵 Welcome to Harmony Hub!

Harmony Hub is a comprehensive music learning and event booking platform with:
- **Two User Types**: Musicians (learners & performers) and Connectors (event organizers)
- **Gamification**: XP, levels, ranks, badges, and leaderboards
- **Learning Center**: Structured lessons and challenges
- **Event Booking System**: Connect musicians with event organizers
- **Authentication**: Email/password + OAuth (Google & GitHub)
- **Role-Based Access**: Different dashboards and features for each user type

## 🚀 Getting Started

The application is ready to use! You have two options:

### Option 1: Try Demo Accounts (Recommended)
On the login page, click one of the demo account buttons:
- **🎸 Demo Musician** - Explore learning features, leaderboard, and gamification
  - Email: `demo.musician@harmonyhub.com`
  - Password: `Demo1234!`
  - Pre-loaded with 250 XP, Level 3, multiple instruments
  
- **🎪 Demo Organizer** - Explore event management features
  - Email: `demo.connector@harmonyhub.com`
  - Password: `Demo1234!`

### Option 2: Create Your Own Account
1. **Sign Up** - Click "Sign up" and create an account as either a Musician or Event Organizer
2. **Complete Your Profile** - Add your details, instruments, and bio
3. **Start Exploring** - Access your personalized dashboard

**Note**: Demo accounts are automatically created when the app first loads.

## 🔐 OAuth Configuration (Optional)

To enable Google and GitHub login, you need to configure OAuth providers in your Supabase dashboard:

### Google OAuth Setup
1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Navigate to: Authentication → Providers → Google
3. Follow the instructions at: https://supabase.com/docs/guides/auth/social-login/auth-google
4. Enable the provider and add your credentials

### GitHub OAuth Setup
1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Navigate to: Authentication → Providers → GitHub
3. Follow the instructions at: https://supabase.com/docs/guides/auth/social-login/auth-github
4. Enable the provider and add your credentials

**Note**: OAuth buttons will show an error until you complete the setup above. Email/password authentication works out of the box.

## 📊 Database Structure

The platform uses Supabase's KV store with the following collections:

### User Management
- `user:{userId}` - User profiles (name, email, role, avatar)
- `musician:{userId}` - Musician profiles (instruments, bio, XP, level, rank)
- `connector:{userId}` - Connector profiles (organization type, bio)

### Learning System
- `lesson:{lessonId}` - Lessons (title, instrument, difficulty, XP)
- `challenge:{challengeId}` - Challenges (title, description, badge reward)
- `progress:{userId}:{lessonId}` - User lesson progress
- `userchallenge:{userId}:{challengeId}` - User challenge completion
- `badge:{userId}:{challengeId}:{timestamp}` - Earned badges

### Event System
- `event:{eventId}` - Events (title, date, location, status)
- `booking:{bookingId}` - Booking requests (eventId, musicianId, status)
- `message:{messageId}` - Messages between users

## 🎮 Features by User Type

### Musicians
- **Dashboard**: View XP, level, rank, and streak
- **Learning Center**: Access lessons and challenges
- **Leaderboard**: Compete globally with other musicians
- **Networking Hub**: Connect with other musicians (coming soon)
- **Profile**: Manage instruments, bio, and pitch

### Event Organizers (Connectors)
- **Dashboard**: View events and booking requests
- **Discover Artists**: Browse and search musicians (coming soon)
- **My Events**: Create and manage events (coming soon)
- **Bookings**: Review and respond to booking requests (coming soon)

## 🏆 Gamification System

### XP & Leveling
- Complete lessons to earn XP (50-150 XP per lesson)
- Complete challenges for bonus XP (200-500 XP)
- Level up every 100 XP
- Track your progress with visual progress bars

### Ranks
- **Novice**: Levels 1-4
- **Adept**: Levels 5-9
- **Virtuoso**: Levels 10-19
- **Maestro**: Level 20+

### Badges
Earn special badges by completing challenges:
- Streak Master
- Song Master
- Guitar Virtuoso
- Piano Maestro
- And more!

## 🔧 Backend API Endpoints

All endpoints are prefixed with `/make-server-5ca581c8`

### Auth
- `POST /auth/signup` - Create new user account
- Authentication via Supabase Auth

### User
- `GET /user/profile` - Get current user profile
- `PUT /user/profile` - Update user profile
- `PUT /musician/profile` - Update musician-specific profile

### Learning
- `GET /lessons` - Get all lessons
- `GET /lessons/:id` - Get lesson by ID
- `POST /lessons/:id/complete` - Complete a lesson
- `GET /challenges` - Get all challenges
- `POST /challenges/:id/complete` - Complete a challenge
- `GET /progress` - Get user's learning progress

### Leaderboard
- `GET /leaderboard` - Get global leaderboard

### Events
- `POST /events` - Create new event
- `GET /events` - Get all events
- `GET /events/:id` - Get event by ID

### Bookings
- `POST /bookings` - Create booking request
- `GET /bookings` - Get user's bookings
- `PUT /bookings/:id` - Update booking status

### Messages
- `POST /messages` - Send message
- `GET /messages` - Get user's messages

### Database
- `POST /seed` - Seed database with initial lessons and challenges (auto-runs on first load)

## 🎨 Design Features

- **Dark Mode First**: Elegant dark theme optimized for visual content
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Modern UI**: Clean, vibrant interface with purple accent colors
- **Smooth Animations**: Polished transitions and hover effects
- **Custom Components**: Built with shadcn/ui components
- **Icon System**: Lucide React icons throughout

## 📱 User Roles & Access Control

The application implements role-based access control:
- Routes and features are restricted based on user role
- Musicians see learning-focused features
- Connectors see event management features
- Profile pages adapt to show role-specific information

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript
- **Styling**: Tailwind CSS v4.0
- **UI Components**: shadcn/ui
- **Backend**: Supabase Edge Functions (Hono web server)
- **Database**: Supabase PostgreSQL (KV store)
- **Authentication**: Supabase Auth
- **Icons**: Lucide React
- **Notifications**: Sonner

## 📝 Notes

- Database is automatically seeded with sample lessons and challenges on first load
- OAuth requires additional configuration in Supabase dashboard
- All user data is stored securely in Supabase
- Session management is handled automatically by Supabase Auth

## 🎯 Next Steps

1. Sign up and create your account
2. Complete your profile with instruments and bio
3. Start learning by completing lessons
4. Compete on the leaderboard
5. Earn badges and level up!

Enjoy your musical journey with Harmony Hub! 🎵🎸🎹🥁
