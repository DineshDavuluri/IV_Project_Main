import { useState } from "react";
import { Header } from "@/components/Header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, Zap, Check, Trash2, Plus, CheckCircle } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useScheduledWorkouts } from "@/hooks/useScheduledWorkouts"
import { ScheduleWorkoutDialog } from "@/components/ScheduleWorkoutDialog"
import { format, parseISO, isBefore, startOfDay } from "date-fns"

export const Schedule = () => {
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const { workouts, isLoading, createWorkout, deleteWorkout, markComplete } = useScheduledWorkouts();

  const today = startOfDay(new Date());

  const upcomingWorkouts = workouts.filter(w => 
    !w.completed && !isBefore(parseISO(w.scheduled_date), today)
  );
  
  const pastWorkouts = workouts.filter(w => 
    !w.completed && isBefore(parseISO(w.scheduled_date), today)
  );
  
  const completedWorkouts = workouts.filter(w => w.completed);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto p-6 space-y-6">
        <div className="text-center space-y-4">
          <Badge className="bg-gradient-accent text-accent-foreground shadow-glow">
            <Calendar className="h-4 w-4 mr-2" />
            Workout Scheduling
          </Badge>
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl">
            Your{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Workout Schedule
            </span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Plan and track your workouts with our smart scheduling system
          </p>
        </div>

        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Scheduled Workouts</h2>
          <Button 
            onClick={() => setDialogOpen(true)}
            className="bg-gradient-primary hover:shadow-glow"
          >
            <Plus className="h-4 w-4 mr-2" />
            Schedule Workout
          </Button>
        </div>

        {isLoading ? (
          <Card className="border-primary/10 bg-gradient-card">
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">Loading your schedule...</p>
            </CardContent>
          </Card>
        ) : workouts.length === 0 ? (
          <Card className="border-primary/10 bg-gradient-card">
            <CardContent className="py-8 text-center space-y-4">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold mb-2">No workouts scheduled</h3>
                <p className="text-muted-foreground mb-4">
                  Start planning your fitness journey by scheduling your first workout
                </p>
                <Button 
                  onClick={() => setDialogOpen(true)}
                  className="bg-gradient-primary hover:shadow-glow"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule Your First Workout
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {upcomingWorkouts.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Upcoming</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {upcomingWorkouts.map((workout) => (
                    <Card key={workout.id} className="border-primary/10 bg-gradient-card hover:shadow-medium transition-all">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg">{workout.exercises?.name}</CardTitle>
                            <CardDescription>
                              <Badge variant="outline" className="mt-2">
                                {workout.exercises?.category}
                              </Badge>
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-primary" />
                            <span>{format(parseISO(workout.scheduled_date), 'MMM dd, yyyy')}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-primary" />
                            <span>{workout.scheduled_time}</span>
                          </div>
                        </div>
                        {workout.notes && (
                          <p className="text-sm text-muted-foreground">{workout.notes}</p>
                        )}
                        <div className="flex gap-2">
                          <Button 
                            size="sm"
                            className="bg-gradient-primary hover:shadow-glow flex-1"
                            onClick={() => markComplete.mutate(workout.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Complete
                          </Button>
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => navigate('/workout')}
                          >
                            <Zap className="h-4 w-4 mr-2" />
                            Start
                          </Button>
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => deleteWorkout.mutate(workout.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {pastWorkouts.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-destructive">Missed</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {pastWorkouts.map((workout) => (
                    <Card key={workout.id} className="border-destructive/20 bg-gradient-card opacity-75">
                      <CardHeader>
                        <CardTitle className="text-lg">{workout.exercises?.name}</CardTitle>
                        <CardDescription>
                          {format(parseISO(workout.scheduled_date), 'MMM dd, yyyy')} at {workout.scheduled_time}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex gap-2">
                        <Button 
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => markComplete.mutate(workout.id)}
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Mark Complete
                        </Button>
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => deleteWorkout.mutate(workout.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {completedWorkouts.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-success">Completed</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {completedWorkouts.slice(0, 4).map((workout) => (
                    <Card key={workout.id} className="border-success/20 bg-gradient-card">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{workout.exercises?.name}</CardTitle>
                            <CardDescription>
                              {format(parseISO(workout.scheduled_date), 'MMM dd, yyyy')}
                            </CardDescription>
                          </div>
                          <CheckCircle className="h-5 w-5 text-success" />
                        </div>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <ScheduleWorkoutDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSchedule={(workout) => createWorkout.mutate(workout)}
      />
    </div>
  )
}