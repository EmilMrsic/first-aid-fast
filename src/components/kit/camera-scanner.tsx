'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  SwitchCamera,
  Zap,
  ZapOff,
  X,
  AlertCircle,
} from 'lucide-react';

interface CameraScannerProps {
  onCapture: (imageData: string) => void;
}

type CameraFacing = 'user' | 'environment';

interface CameraCapabilities {
  hasFlash: boolean;
  hasFrontCamera: boolean;
  hasBackCamera: boolean;
}

export function CameraScanner({ onCapture }: CameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const trackRef = useRef<MediaStreamTrack | null>(null);

  const [isInitialized, setIsInitialized] = useState(false);
  const [facing, setFacing] = useState<CameraFacing>('environment');
  const [flashOn, setFlashOn] = useState(false);
  const [capabilities, setCapabilities] = useState<CameraCapabilities>({
    hasFlash: false,
    hasFrontCamera: false,
    hasBackCamera: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState<
    'prompt' | 'granted' | 'denied' | 'checking'
  >('checking');

  // Check for available cameras
  const checkCameraCapabilities = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(
        (device) => device.kind === 'videoinput'
      );

      // Check if we have multiple cameras (likely front and back)
      const hasMultipleCameras = videoDevices.length > 1;

      setCapabilities((prev) => ({
        ...prev,
        hasFrontCamera: hasMultipleCameras,
        hasBackCamera: videoDevices.length >= 1,
      }));
    } catch (err) {
      console.error('Error checking camera capabilities:', err);
    }
  }, []);

  // Initialize camera stream
  const initializeCamera = useCallback(async () => {
    try {
      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: facing,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      const videoTrack = stream.getVideoTracks()[0];
      trackRef.current = videoTrack;

      // Check for torch/flash capability
      if ('getCapabilities' in videoTrack) {
        const trackCapabilities = videoTrack.getCapabilities() as MediaTrackCapabilities & {
          torch?: boolean;
        };
        setCapabilities((prev) => ({
          ...prev,
          hasFlash: !!trackCapabilities.torch,
        }));
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setIsInitialized(true);
      setPermissionState('granted');
      setError(null);
    } catch (err) {
      console.error('Camera initialization error:', err);

      if (err instanceof DOMException) {
        if (
          err.name === 'NotAllowedError' ||
          err.name === 'PermissionDeniedError'
        ) {
          setPermissionState('denied');
          setError(
            'Camera access was denied. Please enable camera permissions in your browser settings.'
          );
        } else if (
          err.name === 'NotFoundError' ||
          err.name === 'DevicesNotFoundError'
        ) {
          setError(
            'No camera found on this device. Please connect a camera and try again.'
          );
        } else if (err.name === 'NotReadableError') {
          setError(
            'Camera is in use by another application. Please close other apps using the camera.'
          );
        } else if (err.name === 'OverconstrainedError') {
          // Try again with simpler constraints
          try {
            const fallbackStream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
            streamRef.current = fallbackStream;
            if (videoRef.current) {
              videoRef.current.srcObject = fallbackStream;
              await videoRef.current.play();
            }
            setIsInitialized(true);
            setPermissionState('granted');
            setError(null);
            return;
          } catch {
            setError('Unable to access camera with current settings.');
          }
        } else {
          setError(`Camera error: ${err.message}`);
        }
      } else {
        setError('An unexpected error occurred while accessing the camera.');
      }
    }
  }, [facing]);

  // Toggle flash/torch
  const toggleFlash = useCallback(async () => {
    if (!trackRef.current || !capabilities.hasFlash) return;

    try {
      const newFlashState = !flashOn;
      await trackRef.current.applyConstraints({
        advanced: [{ torch: newFlashState } as MediaTrackConstraintSet],
      });
      setFlashOn(newFlashState);
    } catch (err) {
      console.error('Error toggling flash:', err);
    }
  }, [flashOn, capabilities.hasFlash]);

  // Switch between front and back camera
  const switchCamera = useCallback(() => {
    const newFacing = facing === 'user' ? 'environment' : 'user';
    setFacing(newFacing);
    setFlashOn(false); // Reset flash when switching cameras
  }, [facing]);

  // Capture photo
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Flip horizontally if using front camera for natural mirror effect
    if (facing === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Get image as base64 JPEG
    const imageData = canvas.toDataURL('image/jpeg', 0.9);
    onCapture(imageData);
  }, [facing, onCapture]);

  // Check permission state on mount
  useEffect(() => {
    const checkPermission = async () => {
      try {
        if ('permissions' in navigator) {
          const result = await navigator.permissions.query({
            name: 'camera' as PermissionName,
          });
          setPermissionState(result.state);

          result.addEventListener('change', () => {
            setPermissionState(result.state);
          });
        } else {
          // Fallback: try to access camera to check permission
          setPermissionState('prompt');
        }
      } catch {
        // Some browsers don't support permission query for camera
        setPermissionState('prompt');
      }
    };

    checkPermission();
    checkCameraCapabilities();
  }, [checkCameraCapabilities]);

  // Initialize camera when facing changes or on mount
  useEffect(() => {
    if (permissionState === 'granted' || permissionState === 'prompt') {
      initializeCamera();
    }

    return () => {
      // Cleanup stream on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [facing, permissionState, initializeCamera]);

  // Permission denied state
  if (permissionState === 'denied') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Camera Access Required
        </h2>
        <p className="text-muted-foreground max-w-sm mb-6">
          {error ||
            'Please enable camera access in your browser settings to use the scanner.'}
        </p>
        <button
          onClick={() => initializeCamera()}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Error state (permission denied handled above)
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
          <X className="h-8 w-8 text-destructive" />
        </div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Camera Error
        </h2>
        <p className="text-muted-foreground max-w-sm mb-6">{error}</p>
        <button
          onClick={() => {
            setError(null);
            initializeCamera();
          }}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      {/* Camera preview */}
      <div className="relative aspect-[3/4] sm:aspect-video w-full bg-black overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover ${
            facing === 'user' ? 'scale-x-[-1]' : ''
          }`}
        />

        {/* Loading overlay */}
        {!isInitialized && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin" />
              <p className="text-white text-sm">Initializing camera...</p>
            </div>
          </div>
        )}

        {/* Viewfinder overlay */}
        {isInitialized && (
          <div className="absolute inset-0 pointer-events-none">
            {/* Corner brackets */}
            <div className="absolute top-8 left-8 w-12 h-12 border-l-2 border-t-2 border-white/70 rounded-tl-lg" />
            <div className="absolute top-8 right-8 w-12 h-12 border-r-2 border-t-2 border-white/70 rounded-tr-lg" />
            <div className="absolute bottom-24 left-8 w-12 h-12 border-l-2 border-b-2 border-white/70 rounded-bl-lg" />
            <div className="absolute bottom-24 right-8 w-12 h-12 border-r-2 border-b-2 border-white/70 rounded-br-lg" />
          </div>
        )}

        {/* Top controls */}
        <div className="absolute top-4 left-0 right-0 flex justify-between items-center px-4 z-10">
          {/* Flash toggle */}
          {capabilities.hasFlash ? (
            <button
              onClick={toggleFlash}
              className="p-3 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
              aria-label={flashOn ? 'Turn off flash' : 'Turn on flash'}
            >
              {flashOn ? (
                <Zap className="h-6 w-6 fill-yellow-400 text-yellow-400" />
              ) : (
                <ZapOff className="h-6 w-6" />
              )}
            </button>
          ) : (
            <div className="w-12" />
          )}

          {/* Camera switch */}
          {capabilities.hasFrontCamera && capabilities.hasBackCamera && (
            <button
              onClick={switchCamera}
              className="p-3 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
              aria-label="Switch camera"
            >
              <SwitchCamera className="h-6 w-6" />
            </button>
          )}
        </div>
      </div>

      {/* Capture button */}
      <div className="flex justify-center items-center py-6 bg-background">
        <button
          onClick={capturePhoto}
          disabled={!isInitialized}
          className="relative w-20 h-20 rounded-full border-4 border-primary bg-background disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
          aria-label="Take photo"
        >
          <div className="absolute inset-2 rounded-full bg-primary flex items-center justify-center">
            <Camera className="h-8 w-8 text-primary-foreground" />
          </div>
        </button>
      </div>

      {/* Helper text */}
      <p className="text-center text-sm text-muted-foreground px-4 pb-4">
        Position your first aid supplies in the frame and tap to capture
      </p>

      {/* Hidden canvas for capturing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
