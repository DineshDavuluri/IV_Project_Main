import { Header } from "@/components/Header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trophy, Star, Target, Zap, Calendar, Award, TrendingUp, Flame } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAchievements } from "@/hooks/useAchievements"
import { Progress } from "@/components/ui/progress"

const iconMap: Record<string, any> = {
  Zap,
  Target,
  Calendar,
  Trophy,
  Star,
  Award,
};

export const Achievements = () => {
  const navigate = useNavigate();
  const { achievements, userStats, isLoading } = useAchievements();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto p-6">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading achievements...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto p-6 space-y-6">
        <div className="text-center space-y-4">
          <Badge className="bg-gradient-primary text-primary-foreground shadow-glow">
            <Trophy className="h-4 w-4 mr-2" />
            Achievement System
          </Badge>
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl">
            Your{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Fitness Achievements
            </span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Track your progress and unlock achievements as you complete your fitness journey!
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="border-primary/10 bg-gradient-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total XP</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-accent" />
                <span className="text-2xl font-bold">{userStats?.total_xp || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/10 bg-gradient-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Workouts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="text-2xl font-bold">{userStats?.total_workouts || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/10 bg-gradient-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Current Streak</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-destructive" />
                <span className="text-2xl font-bold">{userStats?.current_streak || 0} days</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/10 bg-gradient-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Avg Form Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-success" />
                <span className="text-2xl font-bold">{userStats?.average_form_score || 0}%</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Achievements Grid */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Achievements</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {achievements.map((achievement) => {
              const Icon = iconMap[achievement.icon] || Trophy;
              const progressPercent = (achievement.progress / achievement.total) * 100;
              
              return (
                <Card 
                  key={achievement.key} 
                  className={`relative border-primary/10 bg-gradient-card shadow-medium transition-all hover:shadow-strong ${
                    achievement.unlocked ? 'border-success/30' : ''
                  }`}
                >
                  {achievement.unlocked && (
                    <div className="absolute -top-2 -right-2">
                      <div className="bg-gradient-primary rounded-full p-2 shadow-glow animate-pulse-glow">
                        <Trophy className="h-4 w-4 text-primary-foreground" />
                      </div>
                    </div>
                  )}
                  
                  <CardHeader className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`h-12 w-12 rounded-full flex items-center justify-center shadow-glow ${
                        achievement.unlocked 
                          ? 'bg-gradient-primary' 
                          : 'bg-muted border-2 border-dashed border-primary/30'
                      }`}>
                        <Icon className={`h-6 w-6 ${
                          achievement.unlocked ? 'text-primary-foreground' : 'text-muted-foreground'
                        }`} />
                      </div>
                      <Badge 
                        variant={achievement.unlocked ? "default" : "secondary"} 
                        className={achievement.unlocked ? "bg-gradient-primary" : ""}
                      >
                        {achievement.reward}
                      </Badge>
                    </div>
                    <div>
                      <CardTitle className="text-lg">{achievement.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {achievement.description}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{achievement.progress}/{achievement.total}</span>
                      </div>
                      <Progress value={progressPercent} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Call to Action */}
        {userStats && userStats.total_workouts === 0 && (
          <Card className="border-primary/20 bg-gradient-card shadow-medium text-center">
            <CardContent className="pt-6 space-y-4">
              <Trophy className="h-12 w-12 mx-auto text-primary animate-float" />
              <div>
                <h3 className="text-lg font-semibold mb-2">Start Your Journey!</h3>
                <p className="text-muted-foreground mb-4">
                  Complete your first workout to start earning achievements and XP
                </p>
                <Button 
                  size="lg"
                  className="bg-gradient-primary hover:shadow-glow"
                  onClick={() => navigate('/workout')}
                >
                  <Zap className="h-5 w-5 mr-2" />
                  Start Your First Workout
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}