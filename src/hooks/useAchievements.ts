import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from '@/hooks/use-toast';

export interface Achievement {
  key: string;
  title: string;
  description: string;
  icon: string;
  total: number;
  reward: string;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_key: string;
  unlocked_at: string | null;
  progress: number;
}

export interface UserStats {
  total_workouts: number;
  total_xp: number;
  current_streak: number;
  longest_streak: number;
  last_workout_date: string | null;
  average_form_score: number;
}

const ACHIEVEMENT_DEFINITIONS: Achievement[] = [
  {
    key: 'first_workout',
    title: 'First Workout',
    description: 'Complete your very first workout session',
    icon: 'Zap',
    total: 1,
    reward: '10 XP'
  },
  {
    key: 'perfect_form',
    title: 'Perfect Form',
    description: 'Achieve 95%+ form score in a workout',
    icon: 'Target',
    total: 1,
    reward: '25 XP'
  },
  {
    key: 'consistency_king',
    title: 'Consistency King',
    description: 'Work out 7 days in a row',
    icon: 'Calendar',
    total: 7,
    reward: '50 XP'
  },
  {
    key: 'strength_builder',
    title: 'Strength Builder',
    description: 'Complete 10 strength training sessions',
    icon: 'Trophy',
    total: 10,
    reward: '100 XP'
  },
  {
    key: 'form_master',
    title: 'Form Master',
    description: 'Maintain 90%+ average form score for 30 days',
    icon: 'Star',
    total: 30,
    reward: '200 XP'
  },
  {
    key: 'gym_legend',
    title: 'Gym Legend',
    description: 'Complete 100 total workout sessions',
    icon: 'Award',
    total: 100,
    reward: '500 XP'
  }
];

export const useAchievements = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: userAchievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ['user-achievements', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('user_achievements')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      return data as UserAchievement[];
    },
    enabled: !!user,
  });

  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ['user-stats', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      
      // Create stats if they don't exist
      if (!data) {
        const { data: newStats, error: insertError } = await supabase
          .from('user_stats')
          .insert({
            user_id: user.id,
            total_workouts: 0,
            total_xp: 0,
            current_streak: 0,
            longest_streak: 0,
            average_form_score: 0
          })
          .select()
          .single();

        if (insertError) throw insertError;
        return newStats as UserStats;
      }
      
      return data as UserStats;
    },
    enabled: !!user,
  });

  const updateProgress = useMutation({
    mutationFn: async ({ achievementKey, progress }: { achievementKey: string; progress: number }) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('user_achievements')
        .upsert({
          user_id: user.id,
          achievement_key: achievementKey,
          progress,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-achievements'] });
    },
  });

  const unlockAchievement = useMutation({
    mutationFn: async (achievementKey: string) => {
      if (!user) throw new Error('Not authenticated');

      const achievement = ACHIEVEMENT_DEFINITIONS.find(a => a.key === achievementKey);
      if (!achievement) throw new Error('Achievement not found');

      const { data, error } = await supabase
        .from('user_achievements')
        .upsert({
          user_id: user.id,
          achievement_key: achievementKey,
          progress: achievement.total,
          unlocked_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Update XP
      const xpValue = parseInt(achievement.reward.replace(' XP', ''));
      await supabase
        .from('user_stats')
        .update({
          total_xp: (userStats?.total_xp || 0) + xpValue
        })
        .eq('user_id', user.id);

      return data;
    },
    onSuccess: (_, achievementKey) => {
      const achievement = ACHIEVEMENT_DEFINITIONS.find(a => a.key === achievementKey);
      queryClient.invalidateQueries({ queryKey: ['user-achievements'] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
      
      toast({
        title: "🏆 Achievement Unlocked!",
        description: `${achievement?.title}: ${achievement?.reward}`,
      });
    },
  });

  const achievements = ACHIEVEMENT_DEFINITIONS.map(def => {
    const userAch = userAchievements?.find(ua => ua.achievement_key === def.key);
    return {
      ...def,
      progress: userAch?.progress || 0,
      unlocked: userAch?.unlocked_at ? true : false,
      unlocked_at: userAch?.unlocked_at,
    };
  });

  return {
    achievements,
    userStats,
    isLoading: achievementsLoading || statsLoading,
    updateProgress,
    unlockAchievement,
  };
};
