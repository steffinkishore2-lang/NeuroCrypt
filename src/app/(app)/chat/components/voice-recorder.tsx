'use client';

import { useState, useRef } from 'react';
import { Mic, StopCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface VoiceRecorderProps {
  onVoiceSubmit: (text: string) => void;
  disabled?: boolean;
}

export default function VoiceRecorder({ onVoiceSubmit, disabled }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const handleStartRecording = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };
        mediaRecorderRef.current.onstop = handleStopRecording;
        mediaRecorderRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Error accessing microphone:', err);
        toast({
            variant: "destructive",
            title: "Microphone Error",
            description: "Could not access the microphone. Please check your browser permissions.",
        });
      }
    }
  };

  const handleStopRecording = async () => {
    if (mediaRecorderRef.current) {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      audioChunksRef.current = [];
      setIsLoading(true);

      // Simulate transcription as the Genkit flow is a black box.
      // In a real app, you would send `audioBlob` or a base64 string to a speech-to-text API.
      setTimeout(() => {
        const simulatedKeys = ['alpha-7', 'electric sheep', 'jupiter moon', '42'];
        const simulatedTranscription = simulatedKeys[Math.floor(Math.random() * simulatedKeys.length)];

        toast({
          title: "Voice Input (Simulated)",
          description: `Transcribed as: "${simulatedTranscription}"`,
        });
        onVoiceSubmit(simulatedTranscription);
        setIsLoading(false);
      }, 1500);
    }
  };
  
  const toggleRecording = () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      handleStartRecording();
    }
  };

  return (
    <Button type="button" size="icon" className="rounded-full" onClick={toggleRecording} disabled={disabled || isLoading}>
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <Mic className={cn("h-5 w-5", isRecording && "text-red-500 animate-pulse")} />
      )}
      <span className="sr-only">{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
    </Button>
  );
}
