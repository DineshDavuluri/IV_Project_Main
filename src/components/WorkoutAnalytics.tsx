import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { Calendar, TrendingUp, Target, Award, Activity, Clock, Zap, Trophy } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { format, parseISO, subDays } from 'date-fns';

interface WorkoutStats {
  totalSessions: number;
  totalDuration: number;
  avgFormScore: number;
  totalReps: number;
  streak: number;
  weeklyProgress: Array<{
    date: string;
    sessions: number;
    duration: number;
    avgScore: number;
  }>;
  exerciseDistribution: Array<{
    exercise: string;
    count: number;
    percentage: number;
  }>;
  formTrends: Array<{
    date: string;
    score: number;
  }>;
}

export const WorkoutAnalytics = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<WorkoutStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'all'>('week');

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user, timeframe]);

  const loadAnalytics = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Calculate date range
      const endDate = new Date();
      const startDate = timeframe === 'week' ? subDays(endDate, 7) : 
                      timeframe === 'month' ? subDays(endDate, 30) : 
                      new Date('2020-01-01');

      // Fetch workout sessions with exercises
      const { data: sessions, error } = await supabase
        .from('workout_sessions')
        .select(`
          *,
          exercises (name, category)
        `)
        .eq('user_id', user.id)
        .gte('started_at', startDate.toISOString())
        .order('started_at', { ascending: true });

      if (error) throw error;

      if (!sessions || sessions.length === 0) {
        setStats({
          totalSessions: 0,
          totalDuration: 0,
          avgFormScore: 0,
          totalReps: 0,
          streak: 0,
          weeklyProgress: [],
          exerciseDistribution: [],
          formTrends: []
        });
        return;
      }

      // Calculate comprehensive analytics
      const totalSessions = sessions.length;
      const totalDuration = sessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0);
      const totalReps = sessions.reduce((sum, s) => sum + (s.reps_completed || 0), 0);
      const avgFormScore = sessions.reduce((sum, s) => sum + (s.form_score || 0), 0) / sessions.length;

      // Calculate streak (consecutive days with workouts)
      const sessionDates = [...new Set(sessions.map(s => format(parseISO(s.started_at), 'yyyy-MM-dd')))];
      const streak = calculateStreak(sessionDates);

      // Weekly progress
      const weeklyProgress = generateWeeklyProgress(sessions);

      // Exercise distribution
      const exerciseCount: { [key: string]: number } = {};
      sessions.forEach(session => {
        const exerciseName = session.exercises?.name || 'Unknown';
        exerciseCount[exerciseName] = (exerciseCount[exerciseName] || 0) + 1;
      });

      const exerciseDistribution = Object.entries(exerciseCount).map(([exercise, count]) => ({
        exercise,
        count,
        percentage: (count / totalSessions) * 100
      })).sort((a, b) => b.count - a.count);

      // Form trends
      const formTrends = sessions
        .filter(s => s.form_score && s.form_score > 0)
        .map(s => ({
          date: format(parseISO(s.started_at), 'MMM dd'),
          score: s.form_score || 0
        }));

      setStats({
        totalSessions,
        totalDuration,
        avgFormScore: Math.round(avgFormScore),
        totalReps,
        streak,
        weeklyProgress,
        exerciseDistribution,
        formTrends
      });

    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStreak = (dates: string[]): number => {
    if (dates.length === 0) return 0;
    
    const sortedDates = dates.sort().reverse();
    let streak = 0;
    const today = format(new Date(), 'yyyy-MM-dd');
    let currentDate = today;

    for (const date of sortedDates) {
      if (date === currentDate) {
        streak++;
        currentDate = format(subDays(parseISO(currentDate), 1), 'yyyy-MM-dd');
      } else {
        break;
      }
    }

    return streak;
  };

  const generateWeeklyProgress = (sessions: any[]) => {
    const days = 7;
    const progress = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const daySessions = sessions.filter(s => 
        format(parseISO(s.started_at), 'yyyy-MM-dd') === dateStr
      );
      
      progress.push({
        date: format(date, 'MMM dd'),
        sessions: daySessions.length,
        duration: daySessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0) / 60, // in minutes
        avgScore: daySessions.length > 0 ? 
          daySessions.reduce((sum, s) => sum + (s.form_score || 0), 0) / daySessions.length : 0
      });
    }
    
    return progress;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-muted rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-primary/20 bg-gradient-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.totalSessions}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalSessions > 0 ? 'Great momentum!' : 'Start your journey!'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-success/20 bg-gradient-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Duration</CardTitle>
            <Clock className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{formatDuration(stats.totalDuration)}</div>
            <p className="text-xs text-muted-foreground">
              Time invested in fitness
            </p>
          </CardContent>
        </Card>

        <Card className="border-accent/20 bg-gradient-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Form Score</CardTitle>
            <Target className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{stats.avgFormScore}%</div>
            <Progress value={stats.avgFormScore} className="mt-2 h-1" />
          </CardContent>
        </Card>

        <Card className="border-orange-500/20 bg-gradient-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Zap className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{stats.streak}</div>
            <p className="text-xs text-muted-foreground">
              {stats.streak > 0 ? 'days in a row!' : 'Start building a streak'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weekly Progress */}
        <Card className="border-primary/20 bg-gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Weekly Progress
            </CardTitle>
            <CardDescription>
              Your workout consistency over the past week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.weeklyProgress}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs fill-muted-foreground"
                  />
                  <YAxis className="text-xs fill-muted-foreground" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sessions"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary) / 0.2)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Exercise Distribution */}
        <Card className="border-accent/20 bg-gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-accent" />
              Exercise Distribution
            </CardTitle>
            <CardDescription>
              Your favorite exercises this period
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.exerciseDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="count"
                    label={({ exercise, percentage }) => `${exercise} (${percentage.toFixed(0)}%)`}
                    labelLine={false}
                    fontSize={10}
                  >
                    {stats.exerciseDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Form Score Trend */}
        <Card className="border-success/20 bg-gradient-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-success" />
              Form Score Improvement
            </CardTitle>
            <CardDescription>
              Track your technique improvement over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.formTrends}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs fill-muted-foreground"
                  />
                  <YAxis 
                    domain={[0, 100]}
                    className="text-xs fill-muted-foreground"
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                    formatter={(value) => [`${value}%`, 'Form Score']}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--success))"
                    strokeWidth={3}
                    dot={{ fill: 'hsl(var(--success))', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: 'hsl(var(--success))', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievements */}
      {stats.totalSessions > 0 && (
        <Card className="border-primary/20 bg-gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              Achievements
            </CardTitle>
            <CardDescription>
              Milestones you've reached on your fitness journey
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {stats.totalSessions >= 1 && (
                <Badge className="bg-gradient-primary text-primary-foreground p-3 justify-center">
                  🏃 First Workout Complete
                </Badge>
              )}
              {stats.streak >= 3 && (
                <Badge className="bg-gradient-accent text-accent-foreground p-3 justify-center">
                  🔥 3-Day Streak
                </Badge>
              )}
              {stats.avgFormScore >= 80 && (
                <Badge className="bg-gradient-success text-success-foreground p-3 justify-center">
                  🎯 Form Master (80%+)
                </Badge>
              )}
              {stats.totalReps >= 100 && (
                <Badge className="bg-gradient-hero bg-clip-text text-transparent border-primary p-3 justify-center">
                  💪 100 Reps Milestone
                </Badge>
              )}
              {stats.totalDuration >= 3600 && (
                <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20 p-3 justify-center">
                  ⏰ 1 Hour Total Training
                </Badge>
              )}
              {stats.totalSessions >= 10 && (
                <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 p-3 justify-center">
                  🏆 Dedicated Athlete (10+ Sessions)
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};