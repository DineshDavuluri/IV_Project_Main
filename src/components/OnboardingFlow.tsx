import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { UserProfile } from './UserProfile';
import { ExerciseLibrary } from './ExerciseLibrary';
import { ArrowRight, CheckCircle, Users, Dumbbell, Target, Sparkles } from "lucide-react";
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface OnboardingFlowProps {
  onComplete: () => void;
}

export const OnboardingFlow = ({ onComplete }: OnboardingFlowProps) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [hasProfile, setHasProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const totalSteps = 3;
  const progress = (currentStep / totalSteps) * 100;

  useEffect(() => {
    checkUserProfile();
  }, [user]);

  const checkUserProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setHasProfile(true);
        setCurrentStep(2); // Skip profile setup if already exists
      }
    } catch (error) {
      console.error('Error checking profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Setting up your experience...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Badge className="bg-gradient-primary text-primary-foreground shadow-glow mb-4">
            <Sparkles className="h-4 w-4 mr-2" />
            Welcome to Virtual Gym Coach
          </Badge>
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl mb-4">
            Let's get you started on your{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              fitness journey
            </span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We'll set up your personalized experience in just a few quick steps
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Setup Progress</span>
            <span className="text-sm text-muted-foreground">Step {currentStep} of {totalSteps}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Content */}
        <div className="space-y-6">
          {currentStep === 1 && (
            <Card className="border-primary/20 bg-gradient-card shadow-strong">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center">
                  <Users className="h-8 w-8 text-primary-foreground" />
                </div>
                <CardTitle className="text-2xl">Welcome aboard!</CardTitle>
                <CardDescription>
                  Virtual Gym Coach uses AI to provide real-time form correction, 
                  voice feedback, and personalized workout recommendations.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="text-center p-4 border border-primary/10 rounded-lg bg-muted/20">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Dumbbell className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">AI Pose Detection</h3>
                    <p className="text-sm text-muted-foreground">
                      Real-time analysis of your form using computer vision
                    </p>
                  </div>
                  
                  <div className="text-center p-4 border border-primary/10 rounded-lg bg-muted/20">
                    <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Target className="h-6 w-6 text-accent" />
                    </div>
                    <h3 className="font-semibold mb-2">Voice Coaching</h3>
                    <p className="text-sm text-muted-foreground">
                      Instant feedback and motivation from your AI trainer
                    </p>
                  </div>
                  
                  <div className="text-center p-4 border border-primary/10 rounded-lg bg-muted/20">
                    <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <CheckCircle className="h-6 w-6 text-success" />
                    </div>
                    <h3 className="font-semibold mb-2">Progress Tracking</h3>
                    <p className="text-sm text-muted-foreground">
                      Detailed analytics of your fitness journey
                    </p>
                  </div>
                </div>

                <div className="flex justify-center gap-3">
                  <Button 
                    onClick={handleNext}
                    className="bg-gradient-primary hover:shadow-glow"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">Set Up Your Profile</h2>
                <p className="text-muted-foreground">
                  Tell us about yourself to get personalized recommendations
                </p>
              </div>
              
              <UserProfile />
              
              <div className="flex justify-center gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleSkip}
                  className="border-primary/20 hover:border-primary/40"
                >
                  Skip for now
                </Button>
                <Button 
                  onClick={handleNext}
                  className="bg-gradient-primary hover:shadow-glow"
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">Explore Exercises</h2>
                <p className="text-muted-foreground">
                  Browse our exercise library to see what's available
                </p>
              </div>
              
              <ExerciseLibrary />
              
              <div className="flex justify-center gap-3">
                <Button 
                  onClick={handleNext}
                  className="bg-gradient-primary hover:shadow-glow"
                  size="lg"
                >
                  Start My First Workout
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Skip Option */}
        {currentStep > 1 && (
          <div className="text-center mt-8">
            <Button 
              variant="ghost" 
              onClick={handleSkip}
              className="text-muted-foreground hover:text-foreground"
            >
              Skip setup and go to dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};