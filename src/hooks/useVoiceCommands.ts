import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { parseVoiceCommand } from '@/config/voiceCommands';

// Web Speech API type declarations
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  start(): void;
  stop(): void;
}

declare global {
  interface Window {
    SpeechRecognition: {
      new(): SpeechRecognition;
    };
    webkitSpeechRecognition: {
      new(): SpeechRecognition;
    };
  }
}

interface VoiceCommandsProps {
  onCommand: (command: string, parameters?: any) => void;
  isActive?: boolean;
}

export const useVoiceCommands = ({ onCommand, isActive = true }: VoiceCommandsProps) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [lastCommand, setLastCommand] = useState<string>('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [wakeWordDetected, setWakeWordDetected] = useState(false);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        setIsListening(true);
      };
      
      recognition.onend = () => {
        setIsListening(false);
        // Auto-restart if still active
        if (isActive && recognitionRef.current) {
          setTimeout(() => {
            try {
              recognitionRef.current?.start();
            } catch (error) {
              console.log('Recognition restart failed:', error);
            }
          }, 1000);
        }
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        
        const lowerTranscript = transcript.toLowerCase().trim();
        
        // Check for wake word
        if (lowerTranscript.includes('hey gymmie') || lowerTranscript.includes('hey gymie')) {
          setWakeWordDetected(true);
          toast.success('🎯 Gymmie listening!');
          
          // Process command after wake word
          const commandPart = lowerTranscript.split(/hey gymm?ie[,.]?/)[1]?.trim();
          if (commandPart) {
            processCommand(commandPart);
          }
          
          setTimeout(() => setWakeWordDetected(false), 3000);
        }
      };
      
      recognitionRef.current = recognition;
    } else {
      setIsSupported(false);
      console.warn('Speech Recognition not supported');
    }
  }, [isActive]);

  // Process voice commands using structured command system
  const processCommand = useCallback((command: string) => {
    setLastCommand(command);
    
    const { command: voiceCommand, confidence } = parseVoiceCommand(command);
    
    if (!voiceCommand) {
      toast.info(`🤖 Gymmie heard: "${command}" - Try saying "Hey Gymmie, start pushups"`);
      return;
    }

    // Execute command based on ID
    switch (voiceCommand.id) {
      // Control commands
      case 'start_workout':
        onCommand('start_workout');
        toast.success('🚀 Starting workout session!');
        break;
      case 'pause_workout':
        onCommand('pause_workout');
        toast.success('⏸️ Workout paused!');
        break;
      case 'stop_workout':
        onCommand('stop_workout');
        toast.success('⏹️ Workout stopped!');
        break;
      case 'resume_workout':
        onCommand('resume_workout');
        toast.success('▶️ Resuming workout!');
        break;

      // Exercise commands
      case 'start_pushups':
        onCommand('start_exercise', { exercise: 'push-ups' });
        toast.success('🏋️ Starting Push-ups!');
        break;
      case 'start_squats':
        onCommand('start_exercise', { exercise: 'squats' });
        toast.success('🏋️ Starting Squats!');
        break;
      case 'start_planks':
        onCommand('start_exercise', { exercise: 'plank' });
        toast.success('🏋️ Starting Plank!');
        break;
      case 'start_curls':
        onCommand('start_exercise', { exercise: 'bicep-curls' });
        toast.success('🏋️ Starting Bicep Curls!');
        break;
      case 'start_lunges':
        onCommand('start_exercise', { exercise: 'lunges' });
        toast.success('🏋️ Starting Lunges!');
        break;
      case 'start_jumping_jacks':
        onCommand('start_exercise', { exercise: 'jumping-jacks' });
        toast.success('🏋️ Starting Jumping Jacks!');
        break;
      case 'next_exercise':
        onCommand('next_exercise');
        toast.success('⏭️ Switching to next exercise!');
        break;

      // Info commands
      case 'show_stats':
        onCommand('show_stats');
        toast.success('📊 Showing your progress!');
        break;
      case 'show_form':
        onCommand('show_form');
        toast.info('📐 Analyzing your form...');
        break;
      case 'show_reps':
        onCommand('show_reps');
        break;

      // Demo commands
      case 'demonstrate_current':
      case 'demonstrate_pushups':
      case 'demonstrate_squats':
        const exercise = voiceCommand.id.includes('pushups') ? 'push-ups' : 
                        voiceCommand.id.includes('squats') ? 'squats' : 'current';
        onCommand('demonstrate', { exercise });
        toast.success('👁️ Watch the demonstration!');
        break;

      // Motivation
      case 'motivate':
        onCommand('motivate');
        break;

      // Settings
      case 'increase_reps':
        onCommand('adjust_reps', { adjustment: 5 });
        toast.success('📈 Target reps increased!');
        break;
      case 'decrease_reps':
        onCommand('adjust_reps', { adjustment: -5 });
        toast.success('📉 Target reps decreased!');
        break;
      case 'increase_sets':
        onCommand('adjust_sets', { adjustment: 1 });
        toast.success('📈 Target sets increased!');
        break;
      case 'decrease_sets':
        onCommand('adjust_sets', { adjustment: -1 });
        toast.success('📉 Target sets decreased!');
        break;

      default:
        toast.info(`🤖 Command recognized but not implemented: ${voiceCommand.description}`);
    }
  }, [onCommand]);

  // Start listening
  const startListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) return;
    
    try {
      recognitionRef.current.start();
      toast.success('🎤 Voice commands activated - Say "Hey Gymmie!"');
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
      toast.error('Failed to start voice recognition');
    }
  }, [isSupported]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      setWakeWordDetected(false);
      toast.info('🔇 Voice commands disabled');
    }
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    wakeWordDetected,
    lastCommand,
    startListening,
    stopListening
  };
};