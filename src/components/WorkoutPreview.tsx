import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Play, Pause, RotateCcw, Camera, Mic, Activity } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { toast } from "sonner"

export const WorkoutPreview = () => {
  const [isActive, setIsActive] = useState(false);
  const [reps, setReps] = useState(12);
  const [formScore, setFormScore] = useState(95);
  const [currentTip, setCurrentTip] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();

  const tips = [
    "Great form! Keep your core engaged and maintain that steady pace. 3 more reps to go!",
    "Perfect! Focus on controlling the descent and pushing through your chest.",
    "Excellent technique! Remember to breathe out as you push up.",
    "Outstanding form! You're really getting the hang of this movement."
  ];

  const corrections = [
    { status: "success", message: "✓ Perfect elbow alignment", active: true },
    { status: "warning", message: "→ Lower your body slightly more", active: Math.random() > 0.7 },
    { status: "success", message: "✓ Excellent core stability", active: true }
  ];

  useEffect(() => {
    if (isActive) {
      const interval = setInterval(() => {
        setCurrentTip((prev) => (prev + 1) % tips.length);
        setFormScore(prev => Math.max(85, Math.min(100, prev + Math.random() * 10 - 5)));
        
        // Slowly increase reps to show progress
        if (Math.random() > 0.7) {
          setReps(prev => Math.min(15, prev + 1));
        }
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isActive, tips.length]);

  const handleStart = () => {
    if (user) {
      navigate('/workout');
    } else {
      navigate('/auth');
      toast.info('Sign in to start your full workout experience!');
    }
  };

  const handleDemo = () => {
    setIsActive(!isActive);
    if (!isActive) {
      toast.success('Demo mode activated! This is how the real workout interface works.');
    } else {
      toast.info('Demo paused. Sign up to try the real thing!');
    }
  };

  const progress = (reps / 15) * 100;

  return (
    <section className="py-20 lg:py-32">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <Badge className="bg-gradient-primary text-primary-foreground shadow-glow">
            🏋️ Workout Interface
          </Badge>
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl xl:text-5xl">
            Experience the{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Future of Fitness
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-[800px] mx-auto">
            See how our AI-powered interface guides you through every rep with precision and intelligence.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-start">
          {/* Live Camera Feed Mockup */}
          <Card className="relative overflow-hidden border-primary/20 bg-gradient-card shadow-strong">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5 text-primary" />
                  Live Camera Feed
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${isActive ? 'bg-success animate-pulse' : 'bg-muted'}`} />
                  <span className={`text-sm ${isActive ? 'text-success' : 'text-muted-foreground'}`}>
                    {isActive ? 'Demo Active' : 'Demo Paused'}
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="aspect-video bg-gradient-to-br from-primary/10 to-accent/10 relative">
                {/* Camera overlay UI */}
                <div className="absolute inset-4 border-2 border-primary/40 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Activity className="h-12 w-12 mx-auto mb-4 text-primary animate-pulse-glow" />
                    <p className="text-lg font-medium">AI Pose Detection Active</p>
                    <p className="text-sm text-muted-foreground">Position yourself in the frame</p>
                  </div>
                </div>
                
                {/* Pose detection points overlay */}
                <div className="absolute top-1/4 left-1/3 h-3 w-3 rounded-full bg-primary animate-pulse" />
                <div className="absolute top-1/3 right-1/3 h-3 w-3 rounded-full bg-accent animate-pulse" />
                <div className="absolute bottom-1/3 left-1/2 h-3 w-3 rounded-full bg-success animate-pulse" />
              </div>
            </CardContent>
          </Card>

          {/* Workout Controls & Stats */}
          <div className="space-y-6">
            {/* Current Exercise */}
            <Card className="border-primary/20 bg-gradient-card shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Current Exercise</span>
                  <Badge className="bg-gradient-accent text-accent-foreground">
                    Push-ups
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Focus on proper form and controlled movement
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary">{reps}</div>
                    <div className="text-sm text-muted-foreground">Reps Done</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-accent">3</div>
                    <div className="text-sm text-muted-foreground">Sets Left</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-success">{Math.round(formScore)}%</div>
                    <div className="text-sm text-muted-foreground">Form Score</div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{reps}/15 reps</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Controls */}
            <Card className="border-primary/20 bg-gradient-card shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="h-5 w-5 text-primary" />
                  AI Coach Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <Button 
                    className="bg-gradient-primary hover:shadow-glow flex-1"
                    onClick={handleStart}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {user ? 'Start Real Workout' : 'Sign In to Start'}
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-accent/20 hover:border-accent/40"
                    onClick={handleDemo}
                  >
                    {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-accent/20 hover:border-accent/40"
                    onClick={() => {
                      setIsActive(false);
                      setReps(12);
                      setFormScore(95);
                      toast.info('Demo reset!');
                    }}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="p-4 rounded-lg bg-muted/50 border border-primary/10">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`h-2 w-2 rounded-full ${isActive ? 'bg-primary animate-pulse' : 'bg-muted'}`} />
                    <span className="text-sm font-medium">AI Coach Says:</span>
                  </div>
                  <p className="text-sm text-muted-foreground italic">
                    "{isActive ? tips[currentTip] : 'Click the demo button to see me in action!'}"
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Real-time Corrections */}
            <Card className="border-accent/20 bg-gradient-card shadow-medium">
              <CardHeader>
                <CardTitle className="text-accent">Form Corrections</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {corrections.map((correction, index) => (
                    <div 
                      key={index}
                      className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${
                        correction.status === 'success' 
                          ? 'bg-success/10 border border-success/20' 
                          : 'bg-accent/10 border border-accent/20'
                      } ${isActive && correction.active ? 'opacity-100' : 'opacity-50'}`}
                    >
                      <div className={`h-2 w-2 rounded-full ${
                        correction.status === 'success' ? 'bg-success' : 'bg-accent'
                      } ${isActive && correction.active ? 'animate-pulse' : ''}`} />
                      <span className="text-sm">{correction.message}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}