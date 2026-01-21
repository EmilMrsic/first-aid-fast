'use client';

import { useRef, useState, useCallback } from 'react';
import { Camera, Upload, X, RotateCcw, Loader2 } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';

interface ImageCaptureProps {
  onImageCapture: (imageData: string) => void;
  previewUrl?: string | null;
  isProcessing?: boolean;
  processingText?: string;
  onClear?: () => void;
  className?: string;
  disabled?: boolean;
}

/**
 * ImageCapture component for capturing photos or uploading images
 * Supports both camera capture on mobile and file upload on desktop
 */
export function ImageCapture({
  onImageCapture,
  previewUrl,
  isProcessing = false,
  processingText = 'Processing...',
  onClear,
  className,
  disabled = false,
}: ImageCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isConverting, setIsConverting] = useState(false);

  /**
   * Convert HEIC file to JPEG data URL using server-side conversion
   */
  const convertHeicToJpeg = useCallback(async (file: File): Promise<string> => {
    try {
      console.log('Converting HEIC file via server:', {
        name: file.name,
        type: file.type,
        size: file.size,
      });

      // Use server-side conversion which is more reliable
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/convert-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success || !data.image) {
        throw new Error('Conversion failed - no image returned');
      }

      console.log('Server conversion successful');
      return data.image;
    } catch (err) {
      console.error('HEIC server conversion error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      throw new Error(`Failed to convert image: ${errorMessage}`);
    }
  }, []);

  /**
   * Process a file into a base64 data URL
   */
  const processFile = useCallback(
    async (file: File) => {
      // Check if it's an image (allow empty type for HEIC)
      const isHeic = 
        file.type === 'image/heic' || 
        file.type === 'image/heif' ||
        file.name.toLowerCase().endsWith('.heic') ||
        file.name.toLowerCase().endsWith('.heif');
        
      if (!file.type.startsWith('image/') && !isHeic) {
        console.error('Invalid file type:', file.type);
        return;
      }

      // Convert HEIC to JPEG
      if (isHeic) {
        setIsConverting(true);
        try {
          const jpegDataUrl = await convertHeicToJpeg(file);
          onImageCapture(jpegDataUrl);
        } catch (err) {
          console.error('Failed to convert HEIC:', err);
        } finally {
          setIsConverting(false);
        }
        return;
      }

      // Standard image processing
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          onImageCapture(result);
        }
      };
      reader.onerror = () => {
        console.error('Failed to read file');
      };
      reader.readAsDataURL(file);
    },
    [onImageCapture, convertHeicToJpeg]
  );

  /**
   * Handle file input change (both camera and upload)
   */
  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        processFile(file);
      }
      // Reset the input so the same file can be selected again
      event.target.value = '';
    },
    [processFile]
  );

  /**
   * Handle drag and drop
   */
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (disabled || isProcessing) return;

      const file = e.dataTransfer.files?.[0];
      if (file) {
        processFile(file);
      }
    },
    [disabled, isProcessing, processFile]
  );

  /**
   * Trigger camera capture
   */
  const handleCameraClick = () => {
    cameraInputRef.current?.click();
  };

  /**
   * Trigger file upload
   */
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Clear the current image
   */
  const handleClear = () => {
    onClear?.();
  };

  // Show preview if we have an image
  if (previewUrl) {
    return (
      <div className={cn('relative', className)}>
        <div className="relative aspect-square w-full overflow-hidden rounded-lg border bg-muted">
          {isProcessing ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">{processingText}</p>
            </div>
          ) : null}
          <img
            src={previewUrl}
            alt="Captured item"
            className={cn(
              'h-full w-full object-contain',
              isProcessing && 'opacity-50'
            )}
          />
        </div>
        {!isProcessing && onClear && (
          <div className="mt-2 flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={handleClear}
              disabled={disabled}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Retake
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Show converting state
  if (isConverting) {
    return (
      <div className={cn('space-y-3', className)}>
        <div className="flex aspect-square w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-primary bg-primary/5">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-sm font-medium">Converting image...</p>
          <p className="text-xs text-muted-foreground">HEIC to JPEG</p>
        </div>
      </div>
    );
  }

  // Show capture UI
  return (
    <div className={cn('space-y-3', className)}>
      {/* Hidden file inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled || isProcessing}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled || isProcessing}
      />

      {/* Drop zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={cn(
          'flex aspect-square w-full flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors',
          dragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-muted-foreground/50',
          (disabled || isProcessing) && 'cursor-not-allowed opacity-50'
        )}
      >
        <div className="flex flex-col items-center justify-center p-6 text-center">
          <div className="mb-4 rounded-full bg-muted p-3">
            <Camera className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="mb-1 text-sm font-medium">Add item photo</p>
          <p className="mb-4 text-xs text-muted-foreground">
            Take a photo or upload an image
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleCameraClick}
              disabled={disabled || isProcessing}
            >
              <Camera className="mr-2 h-4 w-4" />
              Camera
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleUploadClick}
              disabled={disabled || isProcessing}
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload
            </Button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Your photo will be automatically enhanced into a product image
      </p>
    </div>
  );
}
