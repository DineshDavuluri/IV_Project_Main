import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { User, Save, Plus, X } from 'lucide-react';

interface UserProfile {
  id?: string;
  user_id: string;
  display_name: string;
  fitness_level: string;
  goals: string[];
  avatar_url?: string;
}

const FITNESS_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' }
];

const COMMON_GOALS = [
  'Weight Loss',
  'Muscle Building',
  'Strength Training',
  'Cardiovascular Health',
  'Flexibility',
  'Endurance',
  'Body Composition',
  'Athletic Performance',
  'Injury Recovery',
  'General Fitness'
];

export const UserProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>({
    user_id: user?.id || '',
    display_name: '',
    fitness_level: 'beginner',
    goals: []
  });
  const [customGoal, setCustomGoal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading profile:', error);
        return;
      }

      if (data) {
        setProfile({
          id: data.id,
          user_id: data.user_id,
          display_name: data.display_name || '',
          fitness_level: data.fitness_level || 'beginner',
          goals: data.goals || [],
          avatar_url: data.avatar_url
        });
      } else {
        // No profile exists, use defaults
        setProfile(prev => ({
          ...prev,
          user_id: user.id
        }));
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setIsInitialLoad(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      const profileData = {
        user_id: user.id,
        display_name: profile.display_name.trim(),
        fitness_level: profile.fitness_level,
        goals: profile.goals,
        updated_at: new Date().toISOString()
      };

      let error;

      if (profile.id) {
        // Update existing profile
        const { error: updateError } = await supabase
          .from('profiles')
          .update(profileData)
          .eq('id', profile.id);
        error = updateError;
      } else {
        // Insert new profile
        const { error: insertError } = await supabase
          .from('profiles')
          .insert([profileData]);
        error = insertError;
      }

      if (error) throw error;

      toast.success('Profile saved successfully!');
      
      // Reload the profile to get the updated data
      loadProfile();
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Failed to save profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddGoal = (goal: string) => {
    if (goal && !profile.goals.includes(goal)) {
      setProfile(prev => ({
        ...prev,
        goals: [...prev.goals, goal]
      }));
    }
  };

  const handleRemoveGoal = (goalToRemove: string) => {
    setProfile(prev => ({
      ...prev,
      goals: prev.goals.filter(goal => goal !== goalToRemove)
    }));
  };

  const handleAddCustomGoal = () => {
    if (customGoal.trim()) {
      handleAddGoal(customGoal.trim());
      setCustomGoal('');
    }
  };

  if (isInitialLoad) {
    return (
      <Card className="border-primary/20 bg-gradient-card shadow-medium">
        <CardContent className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-card shadow-strong">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          Fitness Profile Setup
        </CardTitle>
        <CardDescription>
          Personalize your workout experience by setting up your fitness profile
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Display Name */}
        <div className="space-y-2">
          <Label htmlFor="displayName">Display Name</Label>
          <Input
            id="displayName"
            type="text"
            placeholder="How should we call you?"
            value={profile.display_name}
            onChange={(e) => setProfile(prev => ({ ...prev, display_name: e.target.value }))}
          />
        </div>

        {/* Fitness Level */}
        <div className="space-y-2">
          <Label htmlFor="fitnessLevel">Fitness Level</Label>
          <Select 
            value={profile.fitness_level} 
            onValueChange={(value) => setProfile(prev => ({ ...prev, fitness_level: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select your fitness level" />
            </SelectTrigger>
            <SelectContent>
              {FITNESS_LEVELS.map((level) => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Current Goals */}
        <div className="space-y-2">
          <Label>Current Goals</Label>
          <div className="flex flex-wrap gap-2">
            {profile.goals.map((goal) => (
              <Badge 
                key={goal} 
                variant="secondary" 
                className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
              >
                {goal}
                <button
                  onClick={() => handleRemoveGoal(goal)}
                  className="ml-2 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {profile.goals.length === 0 && (
              <p className="text-muted-foreground text-sm">No goals selected yet</p>
            )}
          </div>
        </div>

        {/* Add Goals */}
        <div className="space-y-3">
          <Label>Add Fitness Goals</Label>
          
          {/* Common Goals */}
          <div className="flex flex-wrap gap-2">
            {COMMON_GOALS.filter(goal => !profile.goals.includes(goal)).map((goal) => (
              <Button
                key={goal}
                variant="outline"
                size="sm"
                onClick={() => handleAddGoal(goal)}
                className="border-primary/20 hover:border-primary/40 hover:bg-primary/5"
              >
                <Plus className="h-3 w-3 mr-1" />
                {goal}
              </Button>
            ))}
          </div>

          {/* Custom Goal Input */}
          <div className="flex gap-2">
            <Input
              placeholder="Add a custom goal..."
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddCustomGoal();
                }
              }}
            />
            <Button
              onClick={handleAddCustomGoal}
              variant="outline"
              className="border-primary/20 hover:border-primary/40"
              disabled={!customGoal.trim()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Save Button */}
        <Button 
          onClick={handleSaveProfile}
          className="w-full bg-gradient-primary hover:shadow-glow"
          disabled={isLoading || !profile.display_name.trim()}
        >
          {isLoading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>}
          <Save className="h-4 w-4 mr-2" />
          Save Profile
        </Button>

        {/* Help Text */}
        <div className="text-sm text-muted-foreground bg-muted/30 p-4 rounded-lg">
          <h4 className="font-medium mb-2">💡 Profile Tips:</h4>
          <ul className="space-y-1 text-xs">
            <li>• Your fitness level helps us adjust exercise recommendations</li>
            <li>• Goals are used to personalize your workout plans</li>
            <li>• You can update this information anytime from your dashboard</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};