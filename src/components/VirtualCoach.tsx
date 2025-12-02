import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bot, TrendingUp, AlertCircle, CheckCircle2, Zap, Target, Heart } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface VirtualCoachProps {
  currentExercise: string | null;
  repsCompleted: number;
  targetReps: number;
  setsCompleted: number;
  targetSets: number;
  formScore: number;
  isActive: boolean;
  onMotivation?: () => void;
}

interface CoachMessage {
  type: 'motivation' | 'correction' | 'achievement' | 'guidance';
  message: string;
  icon: React.ReactNode;
}

export const VirtualCoach = ({
  currentExercise,
  repsCompleted,
  targetReps,
  setsCompleted,
  targetSets,
  formScore,
  isActive,
  onMotivation
}: VirtualCoachProps) => {
  const [currentMessage, setCurrentMessage] = useState<CoachMessage | null>(null);
  const [motivationLevel, setMotivationLevel] = useState<'low' | 'medium' | 'high'>('medium');

  // Generate dynamic coaching messages
  const generateCoachMessage = useCallback((): CoachMessage => {
    const progress = (repsCompleted / targetReps) * 100;
    const overallProgress = ((setsCompleted * targetReps + repsCompleted) / (targetSets * targetReps)) * 100;

    // Form corrections (highest priority)
    if (formScore < 60 && isActive) {
      return {
        type: 'correction',
        message: `Focus on your form! Keep your ${currentExercise?.toLowerCase().includes('squat') ? 'back straight and knees aligned' : currentExercise?.toLowerCase().includes('push') ? 'core tight and elbows at 45°' : 'posture controlled'}. Quality over quantity!`,
        icon: <AlertCircle className="h-5 w-5 text-warning" />
      };
    }

    // Achievement messages
    if (repsCompleted === targetReps && setsCompleted < targetSets) {
      return {
        type: 'achievement',
        message: `Excellent! Set ${setsCompleted + 1} complete! Take 30 seconds rest before the next set.`,
        icon: <CheckCircle2 className="h-5 w-5 text-success" />
      };
    }

    if (setsCompleted === targetSets) {
      return {
        type: 'achievement',
        message: `🎉 Outstanding work! You've completed all ${targetSets} sets! Your dedication is impressive!`,
        icon: <Target className="h-5 w-5 text-success" />
      };
    }

    // Motivation messages based on progress
    if (progress >= 75) {
      return {
        type: 'motivation',
        message: `Almost there! Just ${targetReps - repsCompleted} more reps. Push through, you've got this! 💪`,
        icon: <Zap className="h-5 w-5 text-primary" />
      };
    }

    if (progress >= 50) {
      return {
        type: 'motivation',
        message: `Halfway done! You're doing great! Keep that form tight and power through!`,
        icon: <TrendingUp className="h-5 w-5 text-accent" />
      };
    }

    if (progress >= 25) {
      return {
        type: 'motivation',
        message: `Good start! Maintain your breathing rhythm and focus on each rep. You're building strength!`,
        icon: <Heart className="h-5 w-5 text-destructive" />
      };
    }

    // Starting messages
    if (isActive && repsCompleted === 0) {
      return {
        type: 'guidance',
        message: `Let's begin ${currentExercise}! Remember: controlled movements, proper form, and consistent breathing. I'm here to guide you!`,
        icon: <Bot className="h-5 w-5 text-primary" />
      };
    }

    // Default encouragement
    return {
      type: 'guidance',
      message: `Ready when you are! Select an exercise and let's start building your fitness together!`,
      icon: <Bot className="h-5 w-5 text-primary" />
    };
  }, [currentExercise, repsCompleted, targetReps, setsCompleted, targetSets, formScore, isActive]);

  // Update coach message based on workout state
  useEffect(() => {
    const message = generateCoachMessage();
    setCurrentMessage(message);

    // Update motivation level based on form and progress
    const overallProgress = ((setsCompleted * targetReps + repsCompleted) / (targetSets * targetReps)) * 100;
    
    if (formScore >= 80 && overallProgress >= 50) {
      setMotivationLevel('high');
    } else if (formScore >= 60 || overallProgress >= 30) {
      setMotivationLevel('medium');
    } else {
      setMotivationLevel('low');
    }
  }, [repsCompleted, setsCompleted, formScore, isActive, generateCoachMessage, targetReps, targetSets]);

  // Get motivation color
  const getMotivationColor = () => {
    switch (motivationLevel) {
      case 'high':
        return 'from-success/20 to-success/5';
      case 'medium':
        return 'from-accent/20 to-accent/5';
      case 'low':
        return 'from-warning/20 to-warning/5';
    }
  };

  // Get message type color
  const getMessageTypeColor = (type: CoachMessage['type']) => {
    switch (type) {
      case 'motivation':
        return 'border-primary bg-primary/5';
      case 'correction':
        return 'border-warning bg-warning/5';
      case 'achievement':
        return 'border-success bg-success/5';
      case 'guidance':
        return 'border-accent bg-accent/5';
    }
  };

  const overallProgress = targetReps > 0 
    ? ((setsCompleted * targetReps + repsCompleted) / (targetSets * targetReps)) * 100 
    : 0;

  return (
    <Card className={`border-primary/20 shadow-strong bg-gradient-to-br ${getMotivationColor()}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-primary animate-pulse" />
          Virtual Gym Coach
          <Badge variant="outline" className="ml-auto border-primary/30">
            AI Powered
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Coach Message */}
        {currentMessage && (
          <div className={`p-4 border-2 rounded-lg ${getMessageTypeColor(currentMessage.type)} transition-all duration-300`}>
            <div className="flex items-start gap-3">
              <div className="mt-1">
                {currentMessage.icon}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium leading-relaxed">
                  {currentMessage.message}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Workout Stats */}
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="font-semibold">{Math.round(overallProgress)}%</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gradient-card rounded-lg border border-primary/10">
              <p className="text-xs text-muted-foreground mb-1">Current Set</p>
              <p className="text-2xl font-bold">
                {repsCompleted}<span className="text-sm text-muted-foreground">/{targetReps}</span>
              </p>
            </div>
            <div className="p-3 bg-gradient-card rounded-lg border border-primary/10">
              <p className="text-xs text-muted-foreground mb-1">Sets Done</p>
              <p className="text-2xl font-bold">
                {setsCompleted}<span className="text-sm text-muted-foreground">/{targetSets}</span>
              </p>
            </div>
          </div>

          {/* Form Score */}
          <div className="p-3 bg-gradient-card rounded-lg border border-primary/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">Form Quality</span>
              <Badge 
                variant={formScore >= 80 ? "default" : formScore >= 60 ? "secondary" : "destructive"}
                className="text-xs"
              >
                {formScore >= 80 ? 'Excellent' : formScore >= 60 ? 'Good' : 'Needs Work'}
              </Badge>
            </div>
            <Progress 
              value={formScore} 
              className="h-2"
            />
            <p className="text-xs text-muted-foreground mt-1 text-right">{formScore}%</p>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="p-3 bg-muted/30 rounded-lg border border-primary/10">
          <p className="text-xs font-semibold mb-2 flex items-center gap-2">
            <Zap className="h-3 w-3 text-primary" />
            Pro Tips
          </p>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Breathe steadily - exhale on exertion</li>
            <li>• Stay hydrated between sets</li>
            <li>• Focus on quality over speed</li>
            <li>• Listen to your body</li>
          </ul>
        </div>

        {/* Motivation Button */}
        {isActive && (
          <Button 
            onClick={onMotivation}
            className="w-full bg-gradient-primary hover:shadow-glow"
          >
            <Heart className="h-4 w-4 mr-2" />
            Need Extra Motivation?
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
