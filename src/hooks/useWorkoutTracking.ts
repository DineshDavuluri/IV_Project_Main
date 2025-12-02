import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { WorkoutSession, WorkoutSet, RepQuality, WorkoutStats } from '@/types/workout';

interface UseWorkoutTrackingProps {
  exerciseId: string;
  targetReps: number;
  targetSets: number;
}

export const useWorkoutTracking = ({
  exerciseId,
  targetReps,
  targetSets
}: UseWorkoutTrackingProps) => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [stats, setStats] = useState<WorkoutStats>({
    currentSet: 0,
    currentReps: 0,
    targetSets,
    targetReps,
    formScore: 0,
    duration: 0,
    caloriesBurned: 0,
    repHistory: []
  });
  
  const startTimeRef = useRef<Date | null>(null);
  const currentSetRef = useRef<RepQuality[]>([]);
  const allSetsRef = useRef<WorkoutSet[]>([]);

  // Calculate calories burned (rough estimate)
  const calculateCalories = useCallback((reps: number, duration: number): number => {
    // Rough estimate: 0.3 calories per rep per minute
    const minutes = duration / 60;
    return Math.round(reps * 0.3 * minutes);
  }, []);

  // Start workout session
  const startSession = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error('Please log in to track your workout');
        return null;
      }

      const { data, error } = await supabase
        .from('workout_sessions')
        .insert([{
          user_id: user.id,
          exercise_id: exerciseId,
          sets_completed: 0,
          reps_completed: 0,
          form_score: 0,
          duration_seconds: 0,
          feedback: { overall_quality: 'starting', improvements: [], strengths: [] }
        }])
        .select()
        .single();

      if (error) throw error;

      setSessionId(data.id);
      startTimeRef.current = new Date();
      
      toast.success('Workout session started! 💪');
      return data.id;
    } catch (error) {
      console.error('Error starting session:', error);
      toast.error('Failed to start workout session');
      return null;
    }
  }, [exerciseId]);

  // Record a completed rep
  const recordRep = useCallback((formScore: number, feedback: string[]) => {
    const repQuality: RepQuality = {
      timestamp: Date.now(),
      formScore,
      feedback,
      keypointAccuracy: []
    };

    currentSetRef.current.push(repQuality);
    
    const newReps = stats.currentReps + 1;
    const duration = startTimeRef.current 
      ? Math.floor((Date.now() - startTimeRef.current.getTime()) / 1000)
      : 0;

    setStats(prev => ({
      ...prev,
      currentReps: newReps,
      formScore,
      duration,
      caloriesBurned: calculateCalories(newReps + (stats.currentSet * targetReps), duration),
      repHistory: [...prev.repHistory, repQuality]
    }));

    // Update database
    if (sessionId && startTimeRef.current) {
      supabase
        .from('workout_sessions')
        .update({
          reps_completed: newReps,
          form_score: formScore,
          duration_seconds: duration,
          feedback: {
            average_score: formScore,
            total_reps: newReps + (stats.currentSet * targetReps)
          }
        })
        .eq('id', sessionId)
        .then(({ error }) => {
          if (error) console.error('Error updating rep:', error);
        });
    }

    // Check if set is complete
    if (newReps >= targetReps) {
      completeSet();
    }
  }, [sessionId, stats, targetReps, calculateCalories]);

  // Complete a set
  const completeSet = useCallback(() => {
    if (currentSetRef.current.length === 0) return;

    const avgFormScore = currentSetRef.current.reduce((sum, rep) => sum + rep.formScore, 0) / currentSetRef.current.length;
    const duration = startTimeRef.current 
      ? Math.floor((Date.now() - startTimeRef.current.getTime()) / 1000)
      : 0;

    const completedSet: WorkoutSet = {
      setNumber: stats.currentSet + 1,
      reps: [...currentSetRef.current],
      averageFormScore: avgFormScore,
      completedAt: new Date(),
      duration: duration - (allSetsRef.current.reduce((sum, set) => sum + set.duration, 0))
    };

    allSetsRef.current.push(completedSet);
    currentSetRef.current = [];

    const newSetNumber = stats.currentSet + 1;

    setStats(prev => ({
      ...prev,
      currentSet: newSetNumber,
      currentReps: 0
    }));

    // Update database
    if (sessionId) {
      supabase
        .from('workout_sessions')
        .update({
          sets_completed: newSetNumber,
          reps_completed: 0,
          feedback: JSON.parse(JSON.stringify({
            sets_data: allSetsRef.current,
            average_form_score: avgFormScore
          }))
        })
        .eq('id', sessionId)
        .then(({ error }) => {
          if (error) console.error('Error updating set:', error);
        });
    }

    if (newSetNumber >= targetSets) {
      completeWorkout();
    } else {
      toast.success(`Set ${newSetNumber} complete! 🎯 Take a short break.`);
    }
  }, [sessionId, stats, targetSets]);

  // Complete entire workout
  const completeWorkout = useCallback(() => {
    if (!sessionId || !startTimeRef.current) return;

    const duration = Math.floor((Date.now() - startTimeRef.current.getTime()) / 1000);
    const totalReps = allSetsRef.current.reduce((sum, set) => sum + set.reps.length, 0);
    const avgFormScore = allSetsRef.current.reduce((sum, set) => sum + set.averageFormScore, 0) / allSetsRef.current.length;

    // Analyze workout for feedback
    const improvements: string[] = [];
    const strengths: string[] = [];

    if (avgFormScore >= 80) {
      strengths.push('Excellent form consistency');
    } else if (avgFormScore < 60) {
      improvements.push('Focus on maintaining proper form');
    }

    const overallQuality = avgFormScore >= 80 ? 'excellent' : avgFormScore >= 60 ? 'good' : 'needs improvement';

    supabase
      .from('workout_sessions')
      .update({
        completed_at: new Date().toISOString(),
        sets_completed: allSetsRef.current.length,
        reps_completed: totalReps,
        form_score: avgFormScore,
        duration_seconds: duration,
        feedback: JSON.parse(JSON.stringify({
          overall_quality: overallQuality,
          improvements,
          strengths,
          sets_data: allSetsRef.current
        }))
      })
      .eq('id', sessionId)
      .then(({ error }) => {
        if (error) {
          console.error('Error completing workout:', error);
          toast.error('Failed to save workout');
        } else {
          toast.success(`🎉 Workout complete! ${totalReps} total reps with ${avgFormScore.toFixed(1)}% average form!`);
        }
      });
  }, [sessionId]);

  // Reset workout
  const resetWorkout = useCallback(() => {
    setStats({
      currentSet: 0,
      currentReps: 0,
      targetSets,
      targetReps,
      formScore: 0,
      duration: 0,
      caloriesBurned: 0,
      repHistory: []
    });
    currentSetRef.current = [];
    allSetsRef.current = [];
    startTimeRef.current = null;
    setSessionId(null);
  }, [targetReps, targetSets]);

  return {
    sessionId,
    stats,
    startSession,
    recordRep,
    completeSet,
    completeWorkout,
    resetWorkout
  };
};
