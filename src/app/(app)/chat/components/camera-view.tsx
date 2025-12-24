'use client';

import { useState, useRef, useEffect } from 'react';
import { Camera as CameraIcon, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface CameraViewProps {
  onCapture: (imageDataUri: string) => void;
  onClose: () => void;
}

export default function CameraView({ onCapture, onClose }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
    
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, [toast]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsCapturing(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const imageDataUri = canvas.toDataURL('image/jpeg');
      onCapture(imageDataUri);
      onClose();
    } else {
        toast({
            variant: "destructive",
            title: "Capture Failed",
            description: "Could not capture image. Please try again."
        })
    }
    setIsCapturing(false);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full aspect-video bg-muted rounded-md overflow-hidden">
        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
        {!hasCameraPermission && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <Alert variant="destructive" className="w-4/5">
                <CameraIcon className="h-4 w-4" />
                <AlertTitle>Camera Access Required</AlertTitle>
                <AlertDescription>
                    Please allow camera access to use this feature.
                </AlertDescription>
            </Alert>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <Button onClick={handleCapture} disabled={!hasCameraPermission || isCapturing} size="lg" className="w-full">
        {isCapturing ? (
            <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Capturing...
            </>
        ) : (
            <>
                <Check className="mr-2 h-4 w-4" />
                Capture Photo
            </>
        )}
      </Button>
    </div>
  );
}
