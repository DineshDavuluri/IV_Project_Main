# Virtual Gym Coach - Your Intelligent Workout Assistant

A comprehensive web-based fitness application that combines AI-powered pose detection, real-time voice feedback, and immersive 3D training to deliver a personalized workout experience.

## 🚀 Features

### Core Features
- **🤖 AI-Powered Pose Detection** - Real-time form analysis using TensorFlow.js and MoveNet
- **🎯 3D Virtual Trainer Avatar** - Interactive bodybuilder avatar with AR capabilities
- **🗣️ Voice Coaching** - Instant feedback and motivation using Web Speech API
- **📊 Smart Analytics** - Comprehensive progress tracking and performance insights
- **🔐 Secure Authentication** - User management with Supabase Auth
- **📱 Responsive Design** - Works seamlessly across all devices

### Advanced Capabilities
- **Rep & Set Counting** - Automatic exercise repetition tracking
- **Form Accuracy Scoring** - Real-time posture correctness analysis
- **Progress Visualization** - Charts and graphs showing fitness journey
- **Exercise Library** - Comprehensive database of exercises with instructions
- **Personalized Dashboard** - Detailed session history and statistics
- **AR Integration** - Augmented reality for immersive training
- **Voice Repeat System** - Configurable voice feedback intervals

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript for robust UI development
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for beautiful, responsive styling
- **Shadcn/UI** components for consistent design system

### AI & Computer Vision
- **TensorFlow.js** for client-side machine learning
- **MoveNet** for real-time pose detection
- **Three.js** for 3D graphics and avatar rendering
- **@react-three/fiber** for React Three.js integration

### Backend & Database
- **Supabase** for authentication, database, and real-time features
- **PostgreSQL** for reliable data storage
- **Row Level Security** for data protection

### APIs & Integrations
- **Web Speech API** for voice synthesis and recognition
- **MediaDevices API** for camera access
- **WebGL** for 3D rendering optimization

## 📋 Prerequisites

- Node.js 18+ 
- Modern web browser with WebGL support
- Webcam access for pose detection
- Microphone/speakers for voice features

## 🚀 Quick Start

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd virtual-gym-coach
   npm install
   ```

2. **Environment Setup**
   ```bash
   # Already configured with Supabase
   # Check .env for database connection
   ```

3. **Start Development**
   ```bash
   npm run dev
   ```

4. **Open Application**
   Navigate to `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Shadcn/UI components
│   ├── Avatar3D.tsx     # 3D trainer avatar
│   ├── WorkoutTracker.tsx # Main workout interface
│   ├── UserProfile.tsx  # Profile management
│   ├── ExerciseLibrary.tsx # Exercise browser
│   └── OnboardingFlow.tsx # User onboarding
├── hooks/               # Custom React hooks
│   ├── useAuth.ts       # Authentication logic
│   ├── usePoseDetection.ts # Pose detection engine
│   └── useVoiceFeedback.ts # Voice coaching system
├── pages/               # Application pages
│   ├── Index.tsx        # Landing page
│   ├── Auth.tsx         # Authentication
│   ├── Dashboard.tsx    # User dashboard
│   └── Workout.tsx      # Workout session
├── integrations/        # External service integrations
│   └── supabase/       # Database configuration
└── lib/                # Utility functions
```

## 🎯 Key Features Explained

### AI Pose Detection
- Uses MoveNet Lightning model for fast, accurate pose estimation
- Real-time skeleton tracking with 17 key points
- Form scoring algorithm for exercise quality assessment
- Supports multiple exercise types (push-ups, squats, planks, etc.)

### 3D Virtual Trainer
- Muscular bodybuilder avatar with realistic animations
- Exercise-specific demonstrations
- AR overlay capabilities for real-world integration
- Responsive to user's chosen exercise

### Voice Coaching System
- Configurable feedback intervals (default: 30 seconds)
- Exercise-specific motivational messages
- Rep counting announcements
- Form correction suggestions
- Workout completion celebrations

### Progress Analytics
- Session history with detailed metrics
- Form score trends over time
- Exercise frequency analysis
- Personal records tracking
- Visual charts using Recharts library

## 📊 Database Schema

### Core Tables
- **profiles** - User information and fitness goals
- **exercises** - Exercise library with instructions
- **workout_sessions** - Individual workout records
- **All tables** - Protected with Row Level Security (RLS)

### Security Features
- JWT-based authentication
- Encrypted data storage
- User-specific data isolation
- Secure API endpoints

## 🔧 Configuration

### Exercise Categories
- Strength Training
- Cardio
- Core
- Upper Body
- Lower Body
- Full Body

### Difficulty Levels
- Beginner
- Intermediate
- Advanced

### Supported Exercises
- Push-ups
- Squats
- Planks
- Jumping Jacks
- Mountain Climbers
- Lunges
- Burpees
- High Knees

## 🎨 Design System

### Color Palette
- **Primary**: Blue gradient for main actions
- **Accent**: Orange for highlights and success states
- **Success**: Green for achievements
- **Muted**: Gray for secondary information

### Animations
- Smooth transitions with cubic-bezier easing
- Glow effects for interactive elements
- Skeleton loading states
- Progress animations

## 🚀 Deployment

### Recommended Platforms
- **Vercel** (Primary) - Optimized for React/Vite
- **Netlify** - Alternative with good performance
- **Custom Server** - For advanced configurations

### Environment Variables
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

## 🔒 Security Considerations

- Row Level Security enabled on all tables
- User data isolation and encryption
- Secure authentication flows
- Input validation and sanitization
- HTTPS enforcement in production

## 🧪 Testing

### Browser Compatibility
- Chrome 90+ (Recommended)
- Firefox 88+
- Safari 14+
- Edge 90+

### Device Support
- Desktop computers with webcam
- Laptops with integrated camera
- Tablets with front-facing camera
- Mobile devices (limited features)

## 🎯 Performance Optimization

- Code splitting for faster initial loads
- Lazy loading of 3D components
- Efficient pose detection algorithms
- Optimized database queries
- Image compression and caching

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Check the documentation
- Review existing issues
- Contact the development team

## 🎉 Acknowledgments

- TensorFlow.js team for pose detection models
- Three.js community for 3D graphics resources
- Supabase for backend infrastructure
- Shadcn for UI component system

---

**Virtual Gym Coach** - Transforming fitness through AI technology 🏋️‍♂️💪

Built with ❤️ using modern web technologies
