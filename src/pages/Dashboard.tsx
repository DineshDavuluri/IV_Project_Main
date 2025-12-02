import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Trophy, Target, TrendingUp, Activity, Clock, User } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Header } from '@/components/Header';
import { useNavigate } from 'react-router-dom';

interface WorkoutSession {
  id: string;
  exercise_id: string;
  sets_completed: number;
  reps_completed: number;
  form_score: number;
  duration_seconds: number;
  started_at: string;
  completed_at: string | null;
  feedback: any;
  exercises?: {
    name: string;
    category: string;
    target_muscles: string[];
  };
}

interface UserProfile {
  id: string;
  display_name: string | null;
  fitness_level: string | null;
  goals: string[] | null;
  avatar_url: string | null;
}

interface DashboardStats {
  totalWorkouts: number;
  totalDuration: number;
  averageFormScore: number;
  currentStreak: number;
  weeklyProgress: Array<{ day: string; workouts: number; formScore: number }>;
  exerciseBreakdown: Array<{ exercise: string; count: number; avgScore: number }>;
}

export const Dashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && !loading) {
      loadDashboardData();
    }
  }, [user, loading]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      setIsLoading(true);

      // Load user profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Profile error:', profileError);
      } else if (profileData) {
        setProfile(profileData);
      }

      // Load workout sessions with exercise details
      const { data: sessionsData, error: sessionsError } = await supabase
        .from('workout_sessions')
        .select(`
          *,
          exercises (
            name,
            category,
            target_muscles
          )
        `)
        .eq('user_id', user.id)
        .order('started_at', { ascending: false })
        .limit(50);

      if (sessionsError) {
        console.error('Sessions error:', sessionsError);
        toast.error('Failed to load workout sessions');
      } else if (sessionsData) {
        setSessions(sessionsData);
        calculateStats(sessionsData);
      }
    } catch (error) {
      console.error('Dashboard loading error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (sessions: WorkoutSession[]) => {
    if (!sessions || sessions.length === 0) {
      setStats({
        totalWorkouts: 0,
        totalDuration: 0,
        averageFormScore: 0,
        currentStreak: 0,
        weeklyProgress: [],
        exerciseBreakdown: []
      });
      return;
    }

    const totalWorkouts = sessions.length;
    const totalDuration = sessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0);
    const averageFormScore = sessions.reduce((sum, s) => sum + (s.form_score || 0), 0) / totalWorkouts;

    // Calculate weekly progress (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    const weeklyProgress = last7Days.map(day => {
      const dayWorkouts = sessions.filter(s => 
        s.started_at.split('T')[0] === day
      );
      const avgScore = dayWorkouts.length > 0 
        ? dayWorkouts.reduce((sum, s) => sum + (s.form_score || 0), 0) / dayWorkouts.length 
        : 0;
      
      return {
        day: new Date(day).toLocaleDateString('en-US', { weekday: 'short' }),
        workouts: dayWorkouts.length,
        formScore: Math.round(avgScore)
      };
    });

    // Exercise breakdown
    const exerciseMap = new Map();
    sessions.forEach(session => {
      const exerciseName = session.exercises?.name || 'Unknown';
      if (!exerciseMap.has(exerciseName)) {
        exerciseMap.set(exerciseName, { count: 0, totalScore: 0 });
      }
      const current = exerciseMap.get(exerciseName);
      current.count += 1;
      current.totalScore += session.form_score || 0;
    });

    const exerciseBreakdown = Array.from(exerciseMap.entries()).map(([exercise, data]) => ({
      exercise,
      count: data.count,
      avgScore: Math.round(data.totalScore / data.count)
    }));

    // Calculate current streak (simplified)
    let currentStreak = 0;
    const today = new Date().toISOString().split('T')[0];
    const recentDays = last7Days.slice(-7);
    
    for (let i = recentDays.length - 1; i >= 0; i--) {
      const hasWorkout = sessions.some(s => s.started_at.split('T')[0] === recentDays[i]);
      if (hasWorkout) {
        currentStreak++;
      } else {
        break;
      }
    }

    setStats({
      totalWorkouts,
      totalDuration,
      averageFormScore: Math.round(averageFormScore),
      currentStreak,
      weeklyProgress,
      exerciseBreakdown
    });
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto p-6 space-y-6">
        {/* Welcome Section */}
        <div className="text-center space-y-4">
          <Badge className="bg-gradient-primary text-primary-foreground shadow-glow">
            <Trophy className="h-4 w-4 mr-2" />
            Fitness Dashboard
          </Badge>
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl">
            Welcome back, {profile?.display_name || 'Fitness Enthusiast'}!{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Keep crushing your goals
            </span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Track your progress, analyze your performance, and stay motivated on your fitness journey.
          </p>
        </div>

        {/* Stats Overview */}
        {stats && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-primary/20 bg-gradient-card shadow-medium">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
                <Activity className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{stats.totalWorkouts}</div>
                <p className="text-xs text-muted-foreground">Sessions completed</p>
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-gradient-card shadow-medium">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Duration</CardTitle>
                <Clock className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-accent">{formatDuration(stats.totalDuration)}</div>
                <p className="text-xs text-muted-foreground">Time exercising</p>
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-gradient-card shadow-medium">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Form Score</CardTitle>
                <Target className="h-4 w-4 text-success" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-success">{stats.averageFormScore}%</div>
                <p className="text-xs text-muted-foreground">Posture accuracy</p>
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-gradient-card shadow-medium">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{stats.currentStreak}</div>
                <p className="text-xs text-muted-foreground">Days active</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-4 justify-center">
          <Button 
            className="bg-gradient-primary hover:shadow-glow" 
            size="lg"
            onClick={() => navigate('/workout')}
          >
            <Activity className="h-5 w-5 mr-2" />
            Start New Workout
          </Button>
          <Button 
            variant="outline" 
            className="border-primary/30 hover:border-primary/50" 
            size="lg"
            onClick={() => navigate('/schedule')}
          >
            <Calendar className="h-5 w-5 mr-2" />
            Schedule Training
          </Button>
          <Button 
            variant="outline" 
            className="border-primary/30 hover:border-primary/50" 
            size="lg"
            onClick={() => navigate('/achievements')}
          >
            <Trophy className="h-5 w-5 mr-2" />
            View Achievements
          </Button>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sessions">Recent Sessions</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {stats && (
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Weekly Progress Chart */}
                <Card className="border-primary/20 bg-gradient-card shadow-medium">
                  <CardHeader>
                    <CardTitle>Weekly Progress</CardTitle>
                    <CardDescription>Your workout frequency and form scores this week</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={stats.weeklyProgress}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="day" className="text-xs" />
                        <YAxis className="text-xs" />
                        <Tooltip 
                          contentStyle={{ 
                            background: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="workouts" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={3}
                          name="Workouts"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="formScore" 
                          stroke="hsl(var(--accent))" 
                          strokeWidth={3}
                          name="Form Score %"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Exercise Breakdown */}
                <Card className="border-primary/20 bg-gradient-card shadow-medium">
                  <CardHeader>
                    <CardTitle>Exercise Breakdown</CardTitle>
                    <CardDescription>Your favorite exercises and performance</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={stats.exerciseBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="exercise" className="text-xs" />
                        <YAxis className="text-xs" />
                        <Tooltip 
                          contentStyle={{ 
                            background: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Bar dataKey="count" fill="hsl(var(--primary))" name="Sessions" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="sessions" className="space-y-4">
            <Card className="border-primary/20 bg-gradient-card shadow-medium">
              <CardHeader>
                <CardTitle>Recent Workout Sessions</CardTitle>
                <CardDescription>Your latest training sessions and performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sessions.length === 0 ? (
                    <div className="text-center py-8">
                      <Activity className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-lg font-medium">No workout sessions yet</p>
                      <p className="text-muted-foreground">Start your first workout to see your progress here!</p>
                      <Button 
                        className="mt-4 bg-gradient-primary hover:shadow-glow"
                        onClick={() => navigate('/workout')}
                      >
                        Start Workout
                      </Button>
                    </div>
                  ) : (
                    sessions.map((session) => (
                      <div key={session.id} className="p-4 border border-primary/10 rounded-lg bg-muted/20">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="border-primary/30">
                              {session.exercises?.name || 'Unknown Exercise'}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {new Date(session.started_at).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`${
                              (session.form_score || 0) >= 80 ? 'bg-success' :
                              (session.form_score || 0) >= 60 ? 'bg-accent' : 'bg-destructive'
                            } text-white`}>
                              {session.form_score || 0}% Form
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Sets:</span> {session.sets_completed}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Reps:</span> {session.reps_completed}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Duration:</span> {formatDuration(session.duration_seconds || 0)}
                          </div>
                        </div>
                        
                        {session.exercises?.target_muscles && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {session.exercises.target_muscles.map((muscle, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {muscle}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <Card className="border-primary/20 bg-gradient-card shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Profile Information
                </CardTitle>
                <CardDescription>Manage your fitness profile and goals</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div>
                    <label className="text-sm font-medium">Display Name</label>
                    <p className="text-muted-foreground">{profile?.display_name || 'Not set'}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Fitness Level</label>
                    <p className="text-muted-foreground">{profile?.fitness_level || 'Not set'}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Goals</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {profile?.goals?.map((goal, idx) => (
                        <Badge key={idx} variant="outline" className="border-primary/30">
                          {goal}
                        </Badge>
                      )) || <p className="text-muted-foreground">No goals set</p>}
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Account Email</label>
                    <p className="text-muted-foreground">{user?.email}</p>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full border-primary/20 hover:border-primary/40">
                  Edit Profile
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};