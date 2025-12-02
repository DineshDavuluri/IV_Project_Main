import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from '@/hooks/use-toast';

export interface ScheduledWorkout {
  id: string;
  user_id: string;
  exercise_id: string;
  scheduled_date: string;
  scheduled_time: string;
  duration_minutes: number;
  completed: boolean;
  reminder_enabled: boolean;
  notes?: string;
  exercises?: {
    name: string;
    category: string;
    difficulty?: string;
  };
}

export const useScheduledWorkouts = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: workouts, isLoading } = useQuery({
    queryKey: ['scheduled-workouts', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('scheduled_workouts')
        .select(`
          *,
          exercises (
            name,
            category,
            difficulty
          )
        `)
        .eq('user_id', user.id)
        .order('scheduled_date', { ascending: true })
        .order('scheduled_time', { ascending: true });

      if (error) throw error;
      return data as ScheduledWorkout[];
    },
    enabled: !!user,
  });

  const createWorkout = useMutation({
    mutationFn: async (workout: Omit<ScheduledWorkout, 'id' | 'user_id' | 'completed' | 'exercises'>) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('scheduled_workouts')
        .insert({
          ...workout,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-workouts'] });
      toast({
        title: "Workout Scheduled",
        description: "Your workout has been added to your schedule.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateWorkout = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ScheduledWorkout> & { id: string }) => {
      const { data, error } = await supabase
        .from('scheduled_workouts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-workouts'] });
      toast({
        title: "Updated",
        description: "Workout schedule updated successfully.",
      });
    },
  });

  const deleteWorkout = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('scheduled_workouts')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-workouts'] });
      toast({
        title: "Deleted",
        description: "Workout removed from schedule.",
      });
    },
  });

  const markComplete = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from('scheduled_workouts')
        .update({ completed: true })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-workouts'] });
      toast({
        title: "Completed!",
        description: "Great job! Workout marked as complete.",
      });
    },
  });

  return {
    workouts: workouts || [],
    isLoading,
    createWorkout,
    updateWorkout,
    deleteWorkout,
    markComplete,
  };
};
