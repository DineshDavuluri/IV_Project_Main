import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Camera, Brain, Volume2, BarChart3, Users, Shield } from "lucide-react"

export const FeaturesSection = () => {
  const features = [
    {
      icon: Camera,
      title: "Real-time Pose Detection",
      description: "Advanced TensorFlow.js with MoveNet tracks your movements through your webcam for precise form analysis.",
      badge: "TensorFlow.js",
      gradient: "bg-gradient-primary"
    },
    {
      icon: Brain,
      title: "AI Movement Correction",
      description: "Intelligent algorithms analyze your posture and provide instant corrections for optimal workout form.",
      badge: "AI-Powered",
      gradient: "bg-gradient-accent"
    },
    {
      icon: Volume2,
      title: "Voice Feedback System",
      description: "Web Speech API delivers real-time spoken guidance and encouragement throughout your workout.",
      badge: "Speech API",
      gradient: "bg-gradient-primary"
    },
    {
      icon: BarChart3,
      title: "Progress Analytics",
      description: "Comprehensive tracking of your fitness journey with detailed metrics and performance insights.",
      badge: "Analytics",
      gradient: "bg-gradient-accent"
    },
    {
      icon: Users,
      title: "3D Trainer Avatar",
      description: "Interactive Three.js-powered virtual coach demonstrates perfect form and guides your movements.",
      badge: "Three.js",
      gradient: "bg-gradient-primary"
    },
    {
      icon: Shield,
      title: "Secure Data Storage",
      description: "Your workout data and progress are safely stored and managed with enterprise-grade security.",
      badge: "Supabase",
      gradient: "bg-gradient-accent"
    }
  ]

  return (
    <section id="features" className="py-20 lg:py-32 bg-muted/30">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <Badge className="bg-gradient-accent text-accent-foreground shadow-glow">
            🎯 Advanced Features
          </Badge>
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl xl:text-5xl">
            Cutting-edge Technology for{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Perfect Workouts
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-[800px] mx-auto">
            Our platform combines the latest in AI, computer vision, and web technologies 
            to deliver an unparalleled home fitness experience.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card 
                key={index}
                className="relative group hover:shadow-strong transition-all duration-300 border-primary/10 hover:border-primary/20 bg-gradient-card"
              >
                <CardHeader className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`h-12 w-12 rounded-full ${feature.gradient} flex items-center justify-center shadow-glow group-hover:animate-pulse-glow`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {feature.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
                
                {/* Hover glow effect */}
                <div className="absolute inset-0 rounded-lg bg-gradient-primary opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none" />
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}