'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, User, Send, Fingerprint, Camera, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { handleUserMessage, handleImageMessage } from '../actions';
import type { ChatMessage } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import VoiceRecorder from './voice-recorder';
import CameraView from './camera-view';

export default function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'initial-message',
      role: 'assistant',
      content: "Welcome to NeuroCrypt. I am your secure assistant. How can I help you today? You can ask me anything or use a secret key to unlock a file.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [unlockFile, setUnlockFile] = useState<{ id: string, name: string } | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.role === 'assistant' && lastMessage.audioDataUri) {
      if (audioRef.current) {
        audioRef.current.src = lastMessage.audioDataUri;
        audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
      }
    }
  }, [messages]);

  const processAssistantResponse = (result: Awaited<ReturnType<typeof handleUserMessage>>) => {
    if (result.action === 'unlock') {
      setUnlockFile({ id: result.fileId, name: result.fileName });
      setShowUnlockDialog(true);
      const assistantMessage: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: `Secret key recognized for file: **${result.fileName}**. Please provide authentication.` };
      setMessages((prev) => [...prev, assistantMessage]);
    } else if (result.action === 'chat') {
      const assistantMessage: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: result.response, audioDataUri: result.audioDataUri };
      setMessages((prev) => [...prev, assistantMessage]);
    } else if (result.action === 'error') {
      const assistantMessage: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: result.error };
      setMessages((prev) => [...prev, assistantMessage]);
    }
  }

  const handleSubmit = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await handleUserMessage(text);
      processAssistantResponse(result);
    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: "Sorry, I encountered an error. Please try again." };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageSubmit = async (imageDataUri: string, source: 'camera' | 'upload') => {
    if (!imageDataUri || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: source === 'camera' ? 'Here is an image I captured:' : 'Here is an image I uploaded:',
      imageUrl: imageDataUri,
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const result = await handleImageMessage(imageDataUri);
      processAssistantResponse(result);
    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: "Sorry, I encountered an error processing the image. Please try again."
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageCapture = (imageDataUri: string) => {
    handleImageSubmit(imageDataUri, 'camera');
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageDataUri = e.target?.result as string;
        if (imageDataUri) {
            handleImageSubmit(imageDataUri, 'upload');
        }
      };
      reader.readAsDataURL(file);
    } else if (file) {
        toast({
            variant: "destructive",
            title: "Unsupported File Type",
            description: "Currently, only image files can be uploaded.",
        });
    }
  };
  
  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const onVoiceSubmit = (message: Omit<ChatMessage, 'id' | 'role'>) => {
    const assistantMessage: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', ...message };
    setMessages(prev => [...prev, assistantMessage]);

    if (message.isUnlock && message.unlockFile) {
      setUnlockFile(message.unlockFile);
      setShowUnlockDialog(true);
    }
  };

  const handleBiometricAuth = () => {
    // In a real app, this would trigger WebAuthn
    toast({
      title: 'Authentication Successful',
      description: `Unlocking file: ${unlockFile?.name}`,
    });
    const unlockedMessage: ChatMessage = { 
      id: crypto.randomUUID(), 
      role: 'assistant', 
      content: `File unlocked: **${unlockFile?.name}**. You can now view or download it.`, 
      isFile: true,
      fileName: unlockFile?.name 
    };
    setMessages(prev => [...prev, unlockedMessage]);
    setShowUnlockDialog(false);
    setUnlockFile(null);
  };
  
  const handleDownloadFile = (fileName?: string) => {
    if (!fileName) return;
    toast({
        title: 'Downloading File',
        description: `${fileName} is being downloaded.`,
    });
    // In a real app, this would trigger a file download from a secure URL.
    // For this demo, we'll simulate a download.
    const element = document.createElement("a");
    const file = new Blob(["This is a dummy file for '"+fileName+"'."], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = fileName;
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    element.remove();
  };

  return (
    <>
      <audio ref={audioRef} hidden />
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange}
        className="hidden" 
        accept="image/*"
      />
      <div className="relative flex h-[calc(100vh-8rem)] flex-col rounded-xl bg-card shadow-lg">
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((message) => (
            <div key={message.id} className={cn('flex items-start gap-4', message.role === 'user' ? 'justify-end' : '')}>
              {message.role === 'assistant' && (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bot className="h-6 w-6" />
                </div>
              )}
              <div className={cn(
                'max-w-[75%] rounded-lg p-3 text-sm',
                message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
              )}>
                <p className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: message.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                {message.imageUrl && (
                  <img src={message.imageUrl} alt="User capture" className="mt-2 rounded-lg max-w-full h-auto" />
                )}
                {message.isFile && <Button variant="secondary" className="mt-2" onClick={() => handleDownloadFile(message.fileName)}>Download File</Button>}
              </div>
              {message.role === 'user' && (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                  <User className="h-6 w-6" />
                </div>
              )}
            </div>
          ))}
           {isLoading && (
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bot className="h-6 w-6" />
              </div>
              <div className="max-w-[75%] rounded-lg p-3 bg-muted">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-foreground animate-pulse delay-0"></span>
                  <span className="h-2 w-2 rounded-full bg-foreground animate-pulse delay-150"></span>
                  <span className="h-2 w-2 rounded-full bg-foreground animate-pulse delay-300"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="border-t bg-card p-4">
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(input); }} className="relative">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message or a secret key..."
              className="min-h-[48px] resize-none rounded-2xl border bg-background p-4 pr-48"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(input);
                }
              }}
              disabled={isLoading}
            />
            <div className="absolute right-3 top-3 flex items-center gap-2">
               <Button type="button" size="icon" variant="ghost" className="rounded-full" disabled={isLoading} onClick={() => setIsCameraOpen(true)}>
                <Camera className="h-5 w-5" />
                <span className="sr-only">Use Camera</span>
              </Button>
               <Button type="button" size="icon" variant="ghost" className="rounded-full" disabled={isLoading} onClick={handleAttachClick}>
                <Paperclip className="h-5 w-5" />
                <span className="sr-only">Attach file</span>
              </Button>
              <VoiceRecorder onVoiceSubmit={onVoiceSubmit} disabled={isLoading} />
              <Button type="submit" size="icon" className="rounded-full" disabled={isLoading || !input.trim()}>
                <Send className="h-5 w-5" />
                <span className="sr-only">Send</span>
              </Button>
            </div>
          </form>
        </div>
      </div>
      <Dialog open={showUnlockDialog} onOpenChange={(isOpen) => {
          setShowUnlockDialog(isOpen);
          if (!isOpen) {
            setUnlockFile(null);
          }
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Fingerprint /> Biometric Authentication
            </DialogTitle>
            <DialogDescription>
              To unlock the file <Badge variant="secondary">{unlockFile?.name}</Badge>, please authenticate using your device.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center items-center py-8">
            <Button size="icon" className="h-24 w-24 rounded-full animate-pulse" onClick={handleBiometricAuth}>
                <Fingerprint className="h-12 w-12" />
            </Button>
          </div>
          <DialogFooter>
            <p className="text-xs text-muted-foreground text-center w-full">
              This is a simulation. In a real application, this would trigger your device's biometric sensor.
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
        <DialogContent className="max-w-3xl">
           <DialogHeader>
            <DialogTitle>Camera</DialogTitle>
            <DialogDescription>
              Position the object in the frame and click capture.
            </DialogDescription>
          </DialogHeader>
          <CameraView onCapture={handleImageCapture} onClose={() => setIsCameraOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
