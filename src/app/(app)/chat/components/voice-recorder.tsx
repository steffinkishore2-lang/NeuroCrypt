'use client';

import { useState, useRef } from 'react';
import { Mic, StopCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { handleVoiceMessage } from '../actions';
import type { ChatMessage } from '@/lib/types';

interface VoiceRecorderProps {
  onVoiceSubmit: (message: Omit<ChatMessage, 'id' | 'role'>) => void;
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
        mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        mediaRecorderRef.current.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };
        mediaRecorderRef.current.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          handleTranscription(audioBlob);
          audioChunksRef.current = [];
           // Stop all media tracks to turn off the microphone indicator
          stream.getTracks().forEach(track => track.stop());
        };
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

  const handleStopRecording = () => {
     if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranscription = async (audioBlob: Blob) => {
    setIsLoading(true);
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = reader.result as string;
      try {
        const result = await handleVoiceMessage(base64Audio);
        
        if (result.action === 'unlock') {
           onVoiceSubmit({ content: `Secret key recognized for file: **${result.fileName}**. Please provide authentication.`, isUnlock: true, unlockFile: { id: result.fileId, name: result.fileName }});
        } else if(result.action === 'chat') {
           onVoiceSubmit({ content: result.response });
        } else {
           onVoiceSubmit({ content: result.error });
        }

      } catch (error) {
        console.error("Error handling voice message:", error);
        toast({
          variant: "destructive",
          title: "Voice Command Failed",
          description: "Could not process your voice input. Please try again.",
        });
      } finally {
        setIsLoading(false);
      }
    };
  }
  
  const toggleRecording = () => {
    if (isRecording) {
      handleStopRecording();
    } else {
      handleStartRecording();
    }
  };

  return (
    <Button type="button" size="icon" className="rounded-full" onClick={toggleRecording} disabled={disabled || isLoading}>
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : isRecording ? (
        <StopCircle className={cn("h-5 w-5", isRecording && "text-red-500 animate-pulse")} />
      ) : (
        <Mic className="h-5 w-5" />
      )}
      <span className="sr-only">{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
    </Button>
  );
}
