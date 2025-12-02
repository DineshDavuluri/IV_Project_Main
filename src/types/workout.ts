// Comprehensive workout tracking types

export interface Exercise {
  id: string;
  name: string;
  description: string;
  target_muscles: string[];
  instructions: string[];
  category?: string;
  difficulty?: string;
}

export interface RepQuality {
  timestamp: number;
  formScore: number;
  feedback: string[];
  keypointAccuracy: number[];
}

export interface WorkoutSet {
  setNumber: number;
  reps: RepQuality[];
  averageFormScore: number;
  completedAt: Date;
  duration: number;
}

export interface WorkoutSession {
  id: string;
  exercise_id: string;
  user_id: string;
  sets: WorkoutSet[];
  started_at: Date;
  completed_at?: Date;
  total_duration: number;
  average_form_score: number;
  total_reps: number;
  total_sets: number;
  feedback: {
    overall_quality: string;
    improvements: string[];
    strengths: string[];
  };
}

export interface WorkoutStats {
  currentSet: number;
  currentReps: number;
  targetSets: number;
  targetReps: number;
  formScore: number;
  duration: number;
  caloriesBurned: number;
  repHistory: RepQuality[];
}
