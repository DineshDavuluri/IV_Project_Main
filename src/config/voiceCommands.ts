// Structured voice command configuration

export interface VoiceCommand {
  id: string;
  category: string;
  triggers: string[];
  description: string;
  parameters?: string[];
  examples: string[];
}

export const VOICE_COMMANDS: VoiceCommand[] = [
  // Workout Control Commands
  {
    id: 'start_workout',
    category: 'control',
    triggers: ['start workout', 'begin workout', 'let\'s start', 'start training'],
    description: 'Start your workout session',
    examples: ['Hey Gymmie, start workout']
  },
  {
    id: 'pause_workout',
    category: 'control',
    triggers: ['pause workout', 'pause', 'take a break', 'hold on'],
    description: 'Pause your current workout',
    examples: ['Hey Gymmie, pause workout']
  },
  {
    id: 'stop_workout',
    category: 'control',
    triggers: ['stop workout', 'end workout', 'finish workout', 'quit'],
    description: 'End your workout session',
    examples: ['Hey Gymmie, stop workout']
  },
  {
    id: 'resume_workout',
    category: 'control',
    triggers: ['resume workout', 'continue', 'keep going', 'resume'],
    description: 'Resume your paused workout',
    examples: ['Hey Gymmie, resume workout']
  },
  
  // Exercise Selection Commands
  {
    id: 'start_pushups',
    category: 'exercise',
    triggers: ['start pushups', 'do pushups', 'pushups', 'push ups'],
    description: 'Start push-ups exercise',
    examples: ['Hey Gymmie, start pushups']
  },
  {
    id: 'start_squats',
    category: 'exercise',
    triggers: ['start squats', 'do squats', 'squats'],
    description: 'Start squats exercise',
    examples: ['Hey Gymmie, start squats']
  },
  {
    id: 'start_planks',
    category: 'exercise',
    triggers: ['start plank', 'do plank', 'plank', 'planks'],
    description: 'Start plank exercise',
    examples: ['Hey Gymmie, start plank']
  },
  {
    id: 'start_curls',
    category: 'exercise',
    triggers: ['start curls', 'do curls', 'bicep curls', 'curls'],
    description: 'Start bicep curls exercise',
    examples: ['Hey Gymmie, start curls']
  },
  {
    id: 'start_lunges',
    category: 'exercise',
    triggers: ['start lunges', 'do lunges', 'lunges'],
    description: 'Start lunges exercise',
    examples: ['Hey Gymmie, start lunges']
  },
  {
    id: 'start_jumping_jacks',
    category: 'exercise',
    triggers: ['start jumping jacks', 'do jumping jacks', 'jumping jacks'],
    description: 'Start jumping jacks exercise',
    examples: ['Hey Gymmie, start jumping jacks']
  },
  {
    id: 'next_exercise',
    category: 'exercise',
    triggers: ['next exercise', 'switch exercise', 'change exercise', 'different exercise'],
    description: 'Switch to the next exercise',
    examples: ['Hey Gymmie, next exercise']
  },
  
  // Information Commands
  {
    id: 'show_stats',
    category: 'info',
    triggers: ['show stats', 'my stats', 'show progress', 'progress', 'analytics'],
    description: 'View your workout statistics',
    examples: ['Hey Gymmie, show my stats']
  },
  {
    id: 'show_form',
    category: 'info',
    triggers: ['how is my form', 'check form', 'form check', 'am i doing it right'],
    description: 'Get feedback on your exercise form',
    examples: ['Hey Gymmie, how is my form']
  },
  {
    id: 'show_reps',
    category: 'info',
    triggers: ['how many reps', 'rep count', 'reps done', 'current reps'],
    description: 'Check your current rep count',
    examples: ['Hey Gymmie, how many reps']
  },
  
  // Demonstration Commands
  {
    id: 'demonstrate_current',
    category: 'demo',
    triggers: ['demonstrate', 'show me', 'how to do this', 'show exercise'],
    description: 'Watch a demonstration of the current exercise',
    examples: ['Hey Gymmie, demonstrate']
  },
  {
    id: 'demonstrate_pushups',
    category: 'demo',
    triggers: ['demonstrate pushups', 'show pushups', 'how to do pushups'],
    description: 'Watch push-ups demonstration',
    examples: ['Hey Gymmie, show me pushups']
  },
  {
    id: 'demonstrate_squats',
    category: 'demo',
    triggers: ['demonstrate squats', 'show squats', 'how to do squats'],
    description: 'Watch squats demonstration',
    examples: ['Hey Gymmie, show me squats']
  },
  
  // Motivation Commands
  {
    id: 'motivate',
    category: 'motivation',
    triggers: ['motivate me', 'encourage me', 'pump me up', 'i need motivation'],
    description: 'Get motivational encouragement',
    examples: ['Hey Gymmie, motivate me']
  },
  
  // Settings Commands
  {
    id: 'increase_reps',
    category: 'settings',
    triggers: ['increase reps', 'more reps', 'add reps'],
    description: 'Increase target rep count',
    examples: ['Hey Gymmie, increase reps']
  },
  {
    id: 'decrease_reps',
    category: 'settings',
    triggers: ['decrease reps', 'less reps', 'reduce reps', 'fewer reps'],
    description: 'Decrease target rep count',
    examples: ['Hey Gymmie, decrease reps']
  },
  {
    id: 'increase_sets',
    category: 'settings',
    triggers: ['increase sets', 'more sets', 'add sets'],
    description: 'Increase target set count',
    examples: ['Hey Gymmie, increase sets']
  },
  {
    id: 'decrease_sets',
    category: 'settings',
    triggers: ['decrease sets', 'less sets', 'reduce sets', 'fewer sets'],
    description: 'Decrease target set count',
    examples: ['Hey Gymmie, decrease sets']
  }
];

export const parseVoiceCommand = (transcript: string): { command: VoiceCommand | null; confidence: number } => {
  const lowerTranscript = transcript.toLowerCase().trim();
  
  for (const command of VOICE_COMMANDS) {
    for (const trigger of command.triggers) {
      if (lowerTranscript.includes(trigger)) {
        // Calculate confidence based on how closely the transcript matches the trigger
        const confidence = trigger.length / lowerTranscript.length;
        return { command, confidence };
      }
    }
  }
  
  return { command: null, confidence: 0 };
};

export const getCommandsByCategory = (category: string): VoiceCommand[] => {
  return VOICE_COMMANDS.filter(cmd => cmd.category === category);
};

export const getCommandCategories = (): string[] => {
  return [...new Set(VOICE_COMMANDS.map(cmd => cmd.category))];
};
