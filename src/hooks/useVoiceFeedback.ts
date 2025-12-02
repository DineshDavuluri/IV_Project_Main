import { useState, useCallback, useRef, useEffect } from 'react';

export interface VoiceFeedbackOptions {
  volume?: number;
  rate?: number;
  pitch?: number;
  voice?: SpeechSynthesisVoice;
}

export const useVoiceFeedback = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [lastFeedbackTime, setLastFeedbackTime] = useState(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const lastCommandTimeRef = useRef<number>(Date.now());
  const repeatIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastMessageRef = useRef<string>('');

  // Check for Web Speech API support
  useEffect(() => {
    const speechSupported = 'speechSynthesis' in window;
    setIsSupported(speechSupported);

    if (speechSupported) {
      // Load available voices
      const loadVoices = () => {
        const availableVoices = speechSynthesis.getVoices();
        setVoices(availableVoices);
        
        // Try to find an English voice as default
        const englishVoice = availableVoices.find(voice => 
          voice.lang.startsWith('en') && voice.name.toLowerCase().includes('female')
        ) || availableVoices.find(voice => voice.lang.startsWith('en')) || availableVoices[0];
        
        setSelectedVoice(englishVoice);
      };

      loadVoices();
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Start 30-second repeat timer
  const startRepeatTimer = useCallback(() => {
    if (repeatIntervalRef.current) {
      clearInterval(repeatIntervalRef.current);
    }
    
    repeatIntervalRef.current = setInterval(() => {
      const timeSinceLastCommand = Date.now() - lastCommandTimeRef.current;
      if (timeSinceLastCommand >= 30000 && lastMessageRef.current && !isSpeaking) {
        const encouragementMessages = [
          "Keep going! You're doing great!",
          "Stay focused on your form!",
          "Remember to breathe steadily!",
          "You've got this! Keep pushing!",
          "Maintain that rhythm!"
        ];
        const randomEncouragement = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(randomEncouragement);
        utterance.voice = selectedVoice;
        utterance.volume = 0.8;
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        speechSynthesis.speak(utterance);
        lastCommandTimeRef.current = Date.now();
      }
    }, 5000); // Check every 5 seconds
  }, [selectedVoice, isSpeaking]);

  // Speak text with options
  const speak = useCallback((text: string, options: VoiceFeedbackOptions = {}) => {
    if (!isSupported || !text.trim()) return;

    // Update last command time and message
    lastCommandTimeRef.current = Date.now();
    lastMessageRef.current = text;

    // Stop any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Set voice and options
    utterance.voice = options.voice || selectedVoice;
    utterance.volume = options.volume ?? 0.8;
    utterance.rate = options.rate ?? 1;
    utterance.pitch = options.pitch ?? 1;

    // Event handlers
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    utteranceRef.current = utterance;
    speechSynthesis.speak(utterance);

    // Start the repeat timer
    startRepeatTimer();
  }, [isSupported, selectedVoice, startRepeatTimer]);

  // Stop current speech and repeat timer
  const stop = useCallback(() => {
    if (isSupported) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    if (repeatIntervalRef.current) {
      clearInterval(repeatIntervalRef.current);
      repeatIntervalRef.current = null;
    }
  }, [isSupported]);

  // Pause speech
  const pause = useCallback(() => {
    if (isSupported && isSpeaking) {
      speechSynthesis.pause();
    }
  }, [isSupported, isSpeaking]);

  // Resume speech
  const resume = useCallback(() => {
    if (isSupported) {
      speechSynthesis.resume();
    }
  }, [isSupported]);

  // Get motivational workout messages
  const getWorkoutMessage = useCallback((type: 'start' | 'encouragement' | 'correction' | 'completion', data?: any) => {
    const messages = {
      start: [
        "Let's get started! Remember to maintain proper form.",
        "Time to work out! Focus on your breathing and posture.",
        "Ready to train? Keep your movements controlled and steady."
      ],
      encouragement: [
        "Great form! Keep it up!",
        "You're doing amazing! Stay focused!",
        "Perfect! Maintain that rhythm!",
        "Excellent work! You've got this!",
        "Looking strong! Keep pushing!"
      ],
      correction: [
        "Adjust your posture slightly for better form.",
        "Focus on keeping your core engaged.",
        "Remember to breathe steadily throughout the movement.",
        "Try to keep your movements more controlled.",
        "Great effort! Small adjustment needed for perfect form."
      ],
      completion: [
        "Fantastic workout! Well done!",
        "You crushed it! Great job!",
        "Workout complete! You should be proud!",
        "Amazing effort! Take a well-deserved rest!",
        "Outstanding performance! You're getting stronger!"
      ]
    };

    const messageList = messages[type];
    const randomMessage = messageList[Math.floor(Math.random() * messageList.length)];
    return randomMessage;
  }, []);

  // Provide exercise-specific feedback with 5-second delay
  const provideFeedback = useCallback((exerciseType: string, formScore: number, feedback: string[]) => {
    if (!isSupported) return;

    const currentTime = Date.now();
    
    // Only provide feedback if 5 seconds have passed since last feedback
    if (currentTime - lastFeedbackTime < 5000) {
      return;
    }

    let message = '';

    if (formScore >= 90) {
      message = getWorkoutMessage('encouragement');
    } else if (formScore >= 70) {
      message = "Good form! " + (feedback[0] || "Keep maintaining that posture.");
    } else {
      message = "Let's adjust your form. " + (feedback.find(f => f.startsWith('→'))?.substring(2) || "Focus on your posture.");
    }

    speak(message);
    setLastFeedbackTime(currentTime);
  }, [isSupported, speak, getWorkoutMessage, lastFeedbackTime]);

  // Announce rep count with timing control
  const announceRep = useCallback((repCount: number, targetReps: number) => {
    if (!isSupported) return;

    const currentTime = Date.now();
    
    // Allow rep announcements more frequently than form feedback (2 seconds)
    if (currentTime - lastFeedbackTime < 2000) {
      return;
    }

    if (repCount === targetReps) {
      speak(`Set complete! Great job on ${repCount} reps!`);
      setLastFeedbackTime(currentTime);
    } else if (repCount % 5 === 0 && repCount > 0) {
      speak(`${repCount} reps done! Keep going!`);
      setLastFeedbackTime(currentTime);
    } else if (targetReps - repCount <= 3 && targetReps - repCount > 0) {
      speak(`${targetReps - repCount} more to go!`);
      setLastFeedbackTime(currentTime);
    }
  }, [isSupported, speak, lastFeedbackTime]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (repeatIntervalRef.current) {
        clearInterval(repeatIntervalRef.current);
      }
    };
  }, []);

  return {
    isSupported,
    isSpeaking,
    voices,
    selectedVoice,
    setSelectedVoice,
    speak,
    stop,
    pause,
    resume,
    getWorkoutMessage,
    provideFeedback,
    announceRep,
    startRepeatTimer
  };
};