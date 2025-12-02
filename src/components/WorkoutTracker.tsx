import { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, RotateCcw, Camera, Mic, Activity, Volume2, VolumeX, Smartphone, BarChart3, Eye, EyeOff } from "lucide-react";
import { Avatar3D } from './Avatar3D';
import { VoiceAssistant } from './VoiceAssistant';
import { WorkoutAnalytics } from './WorkoutAnalytics';
import { VirtualCoach } from './VirtualCoach';
import { PoseStickman } from './PoseStickman';
import { usePoseDetection } from '@/hooks/usePoseDetection';
import { useVoiceFeedback } from '@/hooks/useVoiceFeedback';
import { useRepCounter } from '@/hooks/useRepCounter';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Exercise {
  id: string;
  name: string;
  description: string;
  target_muscles: string[];
  instructions: string[];
}

interface WorkoutSession {
  exercise_id: string;
  sets_completed: number;
  reps_completed: number;
  form_score: number;
  duration_seconds: number;
  feedback: any;
}

export const WorkoutTracker = () => {
  const [isActive, setIsActive] = useState(false);
  const [currentExercise, setCurrentExercise] = useState<Exercise | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [repsCompleted, setRepsCompleted] = useState(0);
  const [setsCompleted, setSetsCompleted] = useState(0);
  const [targetReps, setTargetReps] = useState(15);
  const [targetSets, setTargetSets] = useState(3);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [formScore, setFormScore] = useState(0);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isAREnabled, setIsAREnabled] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showStickman, setShowStickman] = useState(true);

  // Initialize hooks at the top level (required by React rules)
  const {
    videoRef,
    canvasRef,
    poses,
    isLoading: isPoseLoading,
    error: poseError,
    startDetection,
    stopDetection,
    analyzeForm,
    updateDrawing
  } = usePoseDetection();

  const {
    isSupported: isVoiceSupported,
    isSpeaking,
    speak,
    stop: stopSpeaking,
    provideFeedback,
    announceRep,
    getWorkoutMessage,
    startRepeatTimer
  } = useVoiceFeedback();

  if (hasError) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="text-center space-y-4">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl">
            Workout Tracker Temporarily Unavailable
          </h1>
          <p className="text-muted-foreground">
            There was an issue loading the workout components. Please refresh the page to try again.
          </p>
          <Button onClick={() => window.location.reload()}>
            Refresh Page
          </Button>
        </div>
      </div>
    );
  }

  // Load exercises from database
  useEffect(() => {
    const loadExercises = async () => {
      try {
        const { data, error } = await supabase
          .from('exercises')
          .select('*')
          .limit(10);

        if (error) throw error;

        setExercises(data || []);
        if (data && data.length > 0) {
          setCurrentExercise(data[0]);
        }
      } catch (error) {
        console.error('Error loading exercises:', error);
        toast.error('Failed to load exercises');
      }
    };

    loadExercises();
  }, []);

  // Automatic rep counting based on pose detection
  const handleRepComplete = useCallback(() => {
    const newReps = repsCompleted + 1;
    setRepsCompleted(newReps);

    // Update database with current progress
    if (currentSessionId && startTime) {
      const duration = Math.floor((Date.now() - startTime.getTime()) / 1000);
      supabase
        .from('workout_sessions')
        .update({
          reps_completed: newReps,
          sets_completed: setsCompleted,
          form_score: formScore,
          duration_seconds: duration,
          feedback: { average_score: formScore }
        })
        .eq('id', currentSessionId)
        .then(({ error }) => {
          if (error) console.error('Error updating workout session:', error);
        });
    }

    if (isVoiceEnabled) {
      announceRep(newReps, targetReps);
    }

    if (newReps >= targetReps) {
      const newSets = setsCompleted + 1;
      setSetsCompleted(newSets);
      setRepsCompleted(0);

      // Update database with completed set
      if (currentSessionId && startTime) {
        const duration = Math.floor((Date.now() - startTime.getTime()) / 1000);
        supabase
          .from('workout_sessions')
          .update({
            reps_completed: 0,
            sets_completed: newSets,
            form_score: formScore,
            duration_seconds: duration,
            feedback: { average_score: formScore }
          })
          .eq('id', currentSessionId)
          .then(({ error }) => {
            if (error) console.error('Error updating workout session:', error);
          });
      }

      if (newSets >= targetSets) {
        // Workout complete
        setIsActive(false);
        stopDetection();
        if (isVoiceEnabled) {
          speak(getWorkoutMessage('completion'));
        }
        
        // Complete session in database
        if (currentSessionId) {
          supabase
            .from('workout_sessions')
            .update({
              completed_at: new Date().toISOString(),
              sets_completed: newSets,
              reps_completed: 0,
              form_score: formScore
            })
            .eq('id', currentSessionId)
            .then(({ error }) => {
              if (error) {
                console.error('Error completing workout session:', error);
                toast.error('Failed to save workout session');
              } else {
                toast.success('🎉 Workout completed and saved! Great job!');
              }
            });
        }
        
        toast.success('Workout completed! 🎉');
      } else {
        if (isVoiceEnabled) {
          speak(`Set ${newSets} complete! Take a short break before the next set.`);
        }
        toast.success(`Set ${newSets} completed!`);
      }
    }
  }, [repsCompleted, setsCompleted, targetReps, targetSets, formScore, currentSessionId, startTime, isVoiceEnabled, announceRep, speak, getWorkoutMessage, stopDetection]);

  const { repCount, detectRep, resetCounter } = useRepCounter({
    exerciseType: currentExercise?.name || '',
    onRepComplete: handleRepComplete,
    enabled: isActive
  });

  // Enhanced form analysis with automatic rep counting
  useEffect(() => {
    if (poses.length > 0 && currentExercise && isActive) {
      const exerciseType = currentExercise.name.toLowerCase();
      const analysis = analyzeForm(exerciseType);
      
      // Update drawing with exercise-specific color coding
      updateDrawing(exerciseType);
      
      setFormScore(analysis.score);

      // Automatically detect and count reps
      detectRep(poses);

      // Provide voice feedback with timing control (handled in hook)
      if (isVoiceEnabled) {
        provideFeedback(exerciseType, analysis.score, analysis.feedback);
      }
    }
  }, [poses, currentExercise, isActive, analyzeForm, updateDrawing, detectRep, provideFeedback, isVoiceEnabled]);

  // Create workout session
  const createWorkoutSession = useCallback(async () => {
    if (!currentExercise) return null;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error('Please log in to track workout sessions');
        return null;
      }

      const sessionData = {
        user_id: user.id,
        exercise_id: currentExercise.id,
        sets_completed: 0,
        reps_completed: 0,
        form_score: 0,
        duration_seconds: 0,
        feedback: { average_score: 0 }
      };

      const { data, error } = await supabase
        .from('workout_sessions')
        .insert([sessionData])
        .select()
        .single();

      if (error) throw error;

      setCurrentSessionId(data.id);
      return data.id;
    } catch (error) {
      console.error('Error creating workout session:', error);
      toast.error('Failed to create workout session');
      return null;
    }
  }, [currentExercise]);

  // Start workout
  const handleStart = useCallback(async () => {
    if (!currentExercise) {
      toast.error('Please select an exercise first');
      return;
    }

    setIsActive(true);
    setStartTime(new Date());
    setRepsCompleted(0);
    setSetsCompleted(0);

    // Create workout session
    const sessionId = await createWorkoutSession();
    if (!sessionId) {
      setIsActive(false);
      return;
    }

    try {
      await startDetection();
      if (isVoiceEnabled) {
        speak(getWorkoutMessage('start'));
        startRepeatTimer();
      }
      toast.success('Workout started! Position yourself in the camera view.');
    } catch (error) {
      console.error('Error starting workout:', error);
      toast.error('Failed to start camera. Please check permissions.');
      setIsActive(false);
    }
  }, [currentExercise, createWorkoutSession, startDetection, isVoiceEnabled, speak, getWorkoutMessage, startRepeatTimer]);

  // Pause workout
  const handlePause = useCallback(() => {
    setIsActive(false);
    stopDetection();
    if (isSpeaking) {
      stopSpeaking();
    }
    toast.info('Workout paused');
  }, [stopDetection, isSpeaking, stopSpeaking]);

  // Reset workout
  const handleReset = useCallback(() => {
    setIsActive(false);
    setRepsCompleted(0);
    setSetsCompleted(0);
    setFormScore(0);
    setStartTime(null);
    setCurrentSessionId(null);
    resetCounter();
    stopDetection();
    if (isSpeaking) {
      stopSpeaking();
    }
    toast.info('Workout reset');
  }, [resetCounter, stopDetection, isSpeaking, stopSpeaking]);

  // Voice command handler
  const handleVoiceCommand = useCallback((command: string, parameters?: any) => {
    switch (command) {
      case 'start_exercise':
        if (parameters?.exercise) {
          const exercise = exercises.find(e => 
            e.name.toLowerCase().includes(parameters.exercise.toLowerCase())
          );
          if (exercise) {
            setCurrentExercise(exercise);
            if (!isActive) {
              handleStart();
            }
          }
        }
        break;
      case 'start_workout':
        if (!isActive) {
          handleStart();
        }
        break;
      case 'stop_workout':
        if (isActive) {
          handlePause();
        }
        break;
      case 'pause_workout':
        if (isActive) {
          handlePause();
        }
        break;
      case 'resume_workout':
        if (!isActive && currentSessionId) {
          handleStart();
        }
        break;
      case 'demonstrate':
        if (parameters?.exercise) {
          const exercise = exercises.find(e => 
            e.name.toLowerCase().includes(parameters.exercise.toLowerCase())
          );
          if (exercise) {
            setCurrentExercise(exercise);
            toast.success(`👁️ Watch the avatar demonstrate ${exercise.name}!`);
          }
        }
        break;
      case 'show_stats':
        setShowAnalytics(true);
        break;
      case 'show_form':
        toast.info(`Current form score: ${formScore.toFixed(1)}%`);
        break;
      case 'show_reps':
        toast.info(`Reps: ${repsCompleted}/${targetReps} | Sets: ${setsCompleted}/${targetSets}`);
        break;
      case 'next_exercise':
        if (exercises.length > 1) {
          const currentIndex = exercises.findIndex(e => e.id === currentExercise?.id);
          const nextIndex = (currentIndex + 1) % exercises.length;
          setCurrentExercise(exercises[nextIndex]);
        }
        break;
      case 'motivate':
        handleMotivation();
        break;
      case 'adjust_reps':
        if (parameters?.adjustment) {
          const newReps = Math.max(5, targetReps + parameters.adjustment);
          setTargetReps(newReps);
          toast.success(`Target reps set to ${newReps}`);
        }
        break;
      case 'adjust_sets':
        if (parameters?.adjustment) {
          const newSets = Math.max(1, targetSets + parameters.adjustment);
          setTargetSets(newSets);
          toast.success(`Target sets set to ${newSets}`);
        }
        break;
    }
  }, [exercises, currentExercise, isActive, currentSessionId, formScore, repsCompleted, targetReps, setsCompleted, targetSets, handleStart, handlePause]);

  // Handle extra motivation
  const handleMotivation = useCallback(() => {
    const motivationalMessages = [
      "You're stronger than you think! Keep pushing!",
      "Every rep is progress! You're doing amazing!",
      "Feel the burn, embrace the challenge!",
      "Your future self will thank you for this!",
      "You didn't come this far to only come this far!",
    ];
    const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
    
    if (isVoiceEnabled) {
      speak(randomMessage);
    }
    toast.success(randomMessage);
  }, [isVoiceEnabled, speak]);

  const progress = ((repsCompleted / targetReps) * 100);

  try {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="text-center space-y-4">
          <Badge className="bg-gradient-primary text-primary-foreground shadow-glow">
            🤖 Gymmie - AI Fitness Trainer Platform
          </Badge>
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl">
            Hey Gymmie!{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Your AI Coach
            </span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Voice-controlled fitness training with real-time pose analysis, form correction, and personalized coaching.
            Just say "Hey Gymmie!" to start.
          </p>
        </div>

        {/* Analytics View */}
        {showAnalytics && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Your Fitness Analytics</h2>
              <Button onClick={() => setShowAnalytics(false)} variant="outline">
                Back to Workout
              </Button>
            </div>
            <WorkoutAnalytics />
          </div>
        )}

        {!showAnalytics && (
          <>
            {/* Voice Assistant */}
            <VoiceAssistant 
              onCommand={handleVoiceCommand}
              isWorkoutActive={isActive}
            />

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Camera and Pose Detection */}
              <Card className="border-primary/20 bg-gradient-card shadow-strong">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Camera className="h-5 w-5 text-primary" />
                      Live Camera Feed
                    </CardTitle>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowStickman(!showStickman)}
                        className="border-accent/20 hover:border-accent/40"
                      >
                        {showStickman ? <Eye className="h-4 w-4 mr-2" /> : <EyeOff className="h-4 w-4 mr-2" />}
                        {showStickman ? 'Hide' : 'Show'} Stickman
                      </Button>
                      <div className={`h-2 w-2 rounded-full ${isActive ? 'bg-success animate-pulse' : 'bg-muted'}`} />
                      <span className={`text-sm ${isActive ? 'text-success' : 'text-muted-foreground'}`}>
                        {isActive ? 'Recording' : 'Stopped'}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="aspect-video bg-gradient-to-br from-primary/10 to-accent/10 relative overflow-hidden">
                    {/* Hidden video element */}
                    <video
                      ref={videoRef}
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ display: 'none' }}
                      playsInline
                      muted
                    />
                    
                    {/* Canvas for pose detection overlay */}
                    <canvas
                      ref={canvasRef}
                      className="absolute inset-0 w-full h-full object-cover"
                      width={640}
                      height={480}
                    />

                    {/* Stickman overlay */}
                    {showStickman && poses.length > 0 && (
                      <PoseStickman 
                        poses={poses}
                        exerciseType={currentExercise?.name.toLowerCase()}
                        width={640}
                        height={480}
                        showLabels={false}
                      />
                    )}

                    {/* Fallback when camera is not active */}
                    {!isActive && (
                      <div className="absolute inset-4 border-2 border-primary/40 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                          <Activity className="h-12 w-12 mx-auto mb-4 text-primary" />
                          <p className="text-lg font-medium">AI Pose Detection Ready</p>
                          <p className="text-sm text-muted-foreground">Click Start to begin workout</p>
                        </div>
                      </div>
                    )}

                    {poseError && (
                      <div className="absolute inset-4 border-2 border-destructive/40 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-sm text-destructive">{poseError}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* 3D Avatar */}
              <Card className="border-primary/20 bg-gradient-card shadow-strong">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-primary" />
                      AI Gym Trainer Avatar
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsAREnabled(!isAREnabled)}
                      className={`border-accent/20 hover:border-accent/40 ${isAREnabled ? 'bg-accent/10' : ''}`}
                    >
                      <Smartphone className="h-4 w-4 mr-2" />
                      {isAREnabled ? 'AR On' : 'AR Off'}
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    Your virtual gym trainer with enhanced muscular physique
                    {isAREnabled && " • AR Mode: Position phone to overlay in real world"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-2">
                  <Avatar3D 
                    isDemo={true} 
                    exerciseType={currentExercise?.name.toLowerCase().replace(/[^a-z]/g, '') || 'idle'}
                    enableAR={isAREnabled}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Virtual Coach */}
              <VirtualCoach
                currentExercise={currentExercise?.name || null}
                repsCompleted={repsCompleted}
                targetReps={targetReps}
                setsCompleted={setsCompleted}
                targetSets={targetSets}
                formScore={formScore}
                isActive={isActive}
                onMotivation={handleMotivation}
              />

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
                      onClick={isActive ? handlePause : handleStart} 
                      className="bg-gradient-primary hover:shadow-glow flex-1"
                      disabled={isPoseLoading}
                    >
                      {isActive ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                      {isActive ? 'Pause Workout' : 'Start Workout'}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={handleReset}
                      className="border-primary/20 hover:border-primary/40"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex gap-3">
                    <Button 
                      onClick={() => setShowAnalytics(true)}
                      variant="outline"
                      className="flex-1 border-success/20 hover:border-success/40 text-success"
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      View Analytics
                    </Button>
                    
                    <Button
                      onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                      variant="outline"
                      size="icon"
                      className={`border-accent/20 hover:border-accent/40 ${isVoiceEnabled ? 'bg-accent/10' : ''}`}
                    >
                      {isVoiceEnabled ? <Volume2 className="h-4 w-4 text-accent" /> : <VolumeX className="h-4 w-4" />}
                    </Button>
                  </div>
                  
                  {isVoiceSupported && (
                    <div className="p-4 rounded-lg bg-muted/50 border border-primary/10">
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`h-2 w-2 rounded-full ${isSpeaking ? 'bg-primary animate-pulse' : 'bg-muted'}`} />
                        <span className="text-sm font-medium">AI Coach Says:</span>
                      </div>
                      <p className="text-sm text-muted-foreground italic">
                        {isActive 
                          ? formScore > 80 
                            ? "Excellent form! Keep up the great work!"
                            : "Focus on your posture and breathing. You're doing great!"
                          : "Ready to start your workout? Let's achieve your fitness goals together!"
                        }
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Enhanced Exercise Selection */}
            <Card className="border-primary/20 bg-gradient-card shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Exercise Library</span>
                  <Badge className="bg-accent/10 text-accent border-accent/20">
                    {exercises.length} Available
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Choose your exercise or say "Hey Gymmie, start [exercise name]" for voice control
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {exercises.map((exercise) => (
                    <Button
                      key={exercise.id}
                      variant={currentExercise?.id === exercise.id ? "default" : "outline"}
                      onClick={() => setCurrentExercise(exercise)}
                      className={`p-4 h-auto text-left justify-start ${
                        currentExercise?.id === exercise.id 
                          ? 'bg-gradient-primary text-primary-foreground shadow-glow' 
                          : 'border-primary/20 hover:border-primary/40 hover:bg-primary/5'
                      }`}
                    >
                      <div className="w-full">
                        <div className="font-medium flex items-center justify-between">
                          {exercise.name}
                          {currentExercise?.id === exercise.id && (
                            <Badge className="bg-primary-foreground/20 text-primary-foreground text-xs">
                              Active
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm opacity-80 mt-1">{exercise.target_muscles?.join(', ')}</div>
                        {exercise.description && (
                          <div className="text-xs opacity-60 mt-2 line-clamp-2">{exercise.description}</div>
                        )}
                      </div>
                    </Button>
                  ))}
                </div>
                
                {/* Voice Command Examples */}
                <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <h4 className="text-sm font-medium text-primary mb-2">Try these voice commands:</h4>
                  <div className="grid gap-2 md:grid-cols-2 text-xs">
                    <div><code className="text-primary">"Hey Gymmie, start push-ups"</code></div>
                    <div><code className="text-accent">"Hey Gymmie, show squats"</code></div>
                    <div><code className="text-success">"Hey Gymmie, my stats"</code></div>
                    <div><code className="text-orange-500">"Hey Gymmie, next exercise"</code></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    );
  } catch (error) {
    console.error('WorkoutTracker render error:', error);
    setHasError(true);
    return null;
  }
};
