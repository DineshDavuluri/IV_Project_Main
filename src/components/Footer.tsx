import { Zap, Github, Twitter, Linkedin, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"

export const Footer = () => {
  const navigate = useNavigate();

  const handleFeatureClick = (feature: string) => {
    toast.info(`${feature} feature - Learn more in our workout section!`);
    const element = document.querySelector('#features');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleWorkoutClick = (workout: string) => {
    toast.info(`${workout} - Sign in to access specialized workout routines!`);
    navigate('/auth');
  };

  const handleSupportClick = (page: string) => {
    toast.info(`${page} page coming soon! For immediate help, contact us via email.`);
  };

  const handleLegalClick = (page: string) => {
    toast.info(`${page} coming soon! We're committed to transparency and user privacy.`);
  };
  return (
    <footer className="border-t border-border/40 bg-card/50 backdrop-blur">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Zap className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold bg-gradient-hero bg-clip-text text-transparent">
                Virtual Gym Coach
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Transform your home workouts with AI-powered pose detection, 
              real-time feedback, and personalized coaching.
            </p>
            <div className="flex gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 w-8 p-0" 
                onClick={() => window.open('https://github.com', '_blank')}
              >
                <Github className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 w-8 p-0"
                onClick={() => window.open('https://twitter.com', '_blank')}
              >
                <Twitter className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 w-8 p-0"
                onClick={() => window.open('https://linkedin.com', '_blank')}
              >
                <Linkedin className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 w-8 p-0"
                onClick={() => window.open('mailto:contact@virtualgymcoach.com', '_blank')}
              >
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Features</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <button 
                  onClick={() => handleFeatureClick('AI Pose Detection')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  AI Pose Detection
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleFeatureClick('Real-time Feedback')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Real-time Feedback
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleFeatureClick('3D Trainer Avatar')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  3D Trainer Avatar
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleFeatureClick('Progress Tracking')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Progress Tracking
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleFeatureClick('Voice Coaching')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Voice Coaching
                </button>
              </li>
            </ul>
          </div>

          {/* Workouts */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Workouts</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <button 
                  onClick={() => handleWorkoutClick('Strength Training')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Strength Training
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleWorkoutClick('Cardio Fitness')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Cardio Fitness
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleWorkoutClick('Flexibility & Yoga')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Flexibility & Yoga
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleWorkoutClick('HIIT Training')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  HIIT Training
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleWorkoutClick('Custom Routines')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Custom Routines
                </button>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <button 
                  onClick={() => handleSupportClick('Getting Started')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Getting Started
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleSupportClick('Documentation')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Documentation
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleSupportClick('FAQ')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  FAQ
                </button>
              </li>
              <li>
                <button 
                  onClick={() => window.open('mailto:contact@virtualgymcoach.com', '_blank')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleSupportClick('Community')}
                  className="hover:text-foreground transition-colors text-left"
                >
                  Community
                </button>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="text-sm text-muted-foreground">
            © 2024 Virtual Gym Coach. All rights reserved.
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <button 
              onClick={() => handleLegalClick('Privacy Policy')}
              className="hover:text-foreground transition-colors"
            >
              Privacy Policy
            </button>
            <button 
              onClick={() => handleLegalClick('Terms of Service')}
              className="hover:text-foreground transition-colors"
            >
              Terms of Service
            </button>
            <button 
              onClick={() => handleLegalClick('Cookie Policy')}
              className="hover:text-foreground transition-colors"
            >
              Cookie Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}