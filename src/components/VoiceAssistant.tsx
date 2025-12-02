import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Volume2, Waves } from "lucide-react";
import { useVoiceCommands } from '@/hooks/useVoiceCommands';

interface VoiceAssistantProps {
  onCommand: (command: string, parameters?: any) => void;
  isWorkoutActive?: boolean;
}

export const VoiceAssistant = ({ onCommand, isWorkoutActive = false }: VoiceAssistantProps) => {
  const [isEnabled, setIsEnabled] = useState(false);

  const {
    isSupported,
    isListening,
    wakeWordDetected,
    lastCommand,
    startListening,
    stopListening
  } = useVoiceCommands({
    onCommand,
    isActive: isEnabled
  });

  const handleToggleVoice = () => {
    if (isEnabled) {
      stopListening();
      setIsEnabled(false);
    } else {
      startListening();
      setIsEnabled(true);
    }
  };

  if (!isSupported) {
    return (
      <Card className="border-muted-foreground/20 bg-muted/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-muted-foreground">
            <MicOff className="h-5 w-5" />
            Voice Assistant Unavailable
          </CardTitle>
          <CardDescription>
            Your browser doesn't support voice recognition
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-card shadow-medium">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-primary" />
            Gymmie Voice Assistant
            {wakeWordDetected && (
              <Badge className="bg-gradient-primary text-primary-foreground animate-pulse">
                Listening
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            {isListening && (
              <Waves className="h-4 w-4 text-success animate-pulse" />
            )}
            <div className={`h-2 w-2 rounded-full ${isEnabled && isListening ? 'bg-success animate-pulse' : 'bg-muted'}`} />
          </div>
        </div>
        <CardDescription>
          Say "Hey Gymmie!" followed by your command for hands-free control
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <Button 
          onClick={handleToggleVoice}
          className={`w-full ${isEnabled ? 'bg-gradient-primary hover:shadow-glow' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
          variant={isEnabled ? "default" : "outline"}
        >
          {isEnabled ? (
            <>
              <Mic className="h-4 w-4 mr-2" />
              Voice Active
            </>
          ) : (
            <>
              <MicOff className="h-4 w-4 mr-2" />
              Enable Voice
            </>
          )}
        </Button>

        {/* Voice Commands Help */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground">Available Commands:</h4>
          <div className="grid grid-cols-1 gap-2 text-xs">
            <div className="p-2 bg-primary/5 rounded border-l-2 border-primary/20">
              <code className="text-primary">"Hey Gymmie, start pushups"</code>
              <p className="text-muted-foreground mt-1">Begin push-up exercise</p>
            </div>
            <div className="p-2 bg-accent/5 rounded border-l-2 border-accent/20">
              <code className="text-accent">"Hey Gymmie, show squats"</code>
              <p className="text-muted-foreground mt-1">Demonstrate squat form</p>
            </div>
            <div className="p-2 bg-success/5 rounded border-l-2 border-success/20">
              <code className="text-success">"Hey Gymmie, stop workout"</code>
              <p className="text-muted-foreground mt-1">End current session</p>
            </div>
            <div className="p-2 bg-orange-500/5 rounded border-l-2 border-orange-500/20">
              <code className="text-orange-500">"Hey Gymmie, my stats"</code>
              <p className="text-muted-foreground mt-1">View progress dashboard</p>
            </div>
          </div>
        </div>

        {/* Last Command */}
        {lastCommand && (
          <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
            <div className="text-xs text-primary font-medium">Last Command:</div>
            <div className="text-sm text-primary mt-1">"{lastCommand}"</div>
          </div>
        )}

        {/* Status */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Status:</span>
          <span className={isEnabled && isListening ? 'text-success' : 'text-muted-foreground'}>
            {isEnabled ? (isListening ? 'Listening for "Hey Gymmie!"' : 'Starting...') : 'Disabled'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};