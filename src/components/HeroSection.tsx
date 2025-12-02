import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, Zap, Eye, Brain, TrendingUp } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { toast } from "sonner"
import heroImage from "@/assets/hero-coach.jpg"

export const HeroSection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleStartWorkout = () => {
    if (user) {
      navigate('/workout');
    } else {
      navigate('/auth');
      toast.info('Please sign in to start your workout');
    }
  };

  const handleWatchDemo = () => {
    // Create a demo that shows the features
    toast.success('Demo feature coming soon! For now, try signing up to experience the full workout.');
    const featuresElement = document.querySelector('#features') as HTMLElement;
    if (featuresElement) {
      window.scrollTo({ 
        top: featuresElement.offsetTop || 0, 
        behavior: 'smooth' 
      });
    }
  };

  return (
    <section className="relative overflow-hidden py-20 lg:py-32">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-hero opacity-10" />
      <div className="absolute inset-0 bg-gradient-radial from-primary/5 via-transparent to-transparent" />
      
      <div className="container relative">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <Badge className="bg-gradient-primary text-primary-foreground shadow-glow animate-pulse-glow">
                🚀 AI-Powered Fitness Revolution
              </Badge>
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl lg:text-5xl xl:text-6xl">
                Your{" "}
                <span className="bg-gradient-hero bg-clip-text text-transparent">
                  Virtual Gym Coach
                </span>{" "}
                for Perfect Form
              </h1>
              <p className="text-xl text-muted-foreground max-w-[600px]">
                Experience the future of home fitness with AI-powered pose detection, 
                real-time voice feedback, and a 3D trainer avatar that guides you to perfect form.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="bg-gradient-primary hover:shadow-glow transition-all duration-300 group"
                onClick={handleStartWorkout}
              >
                <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                Start Your First Workout
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-primary/20 hover:border-primary/40 hover:shadow-soft"
                onClick={handleWatchDemo}
              >
                <Eye className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8">
              <div className="text-center">
                <div className="h-12 w-12 mx-auto mb-2 rounded-full bg-gradient-primary flex items-center justify-center shadow-glow">
                  <Brain className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-sm text-muted-foreground">AI Pose Detection</div>
              </div>
              <div className="text-center">
                <div className="h-12 w-12 mx-auto mb-2 rounded-full bg-gradient-accent flex items-center justify-center shadow-glow">
                  <Zap className="h-6 w-6 text-accent-foreground" />
                </div>
                <div className="text-sm text-muted-foreground">Real-time Feedback</div>
              </div>
              <div className="text-center">
                <div className="h-12 w-12 mx-auto mb-2 rounded-full bg-gradient-primary flex items-center justify-center shadow-glow">
                  <TrendingUp className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-sm text-muted-foreground">Progress Tracking</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <Card className="relative overflow-hidden border-primary/20 bg-gradient-card shadow-strong">
              <div className="aspect-video">
                <img
                  src={heroImage}
                  alt="Virtual Gym Coach AI Avatar"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-card/90 backdrop-blur rounded-lg p-4 border border-primary/20">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-success animate-pulse" />
                    <span className="text-sm font-medium">AI Coach Active</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Analyzing posture and providing real-time corrections
                  </div>
                </div>
              </div>
            </Card>
            
            {/* Floating elements */}
            <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-gradient-primary opacity-20 animate-float" />
            <div className="absolute -bottom-4 -left-4 h-16 w-16 rounded-full bg-gradient-accent opacity-20 animate-float" style={{ animationDelay: '1s' }} />
          </div>
        </div>
      </div>
    </section>
  )
}