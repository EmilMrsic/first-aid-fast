'use client';

import { useCallback, useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X, AlertCircle, Loader2 } from 'lucide-react';

interface ImageUploadProps {
  onUpload: (file: File) => void;
  maxSizeMB?: number;
  acceptedTypes?: string[];
}

export function ImageUpload({
  onUpload,
  maxSizeMB = 10,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'],
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const validateFile = useCallback(
    (file: File): string | null => {
      // Check file type - also allow empty type for HEIC files that might not report correctly
      const isHeic = file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif');
      if (!acceptedTypes.includes(file.type) && !isHeic && file.type !== '') {
        return `Invalid file type. Please upload a ${acceptedTypes
          .map((t) => t.split('/')[1].toUpperCase())
          .join(', ')} image.`;
      }

      // Check file size
      if (file.size > maxSizeBytes) {
        return `File is too large. Maximum size is ${maxSizeMB}MB.`;
      }

      return null;
    },
    [acceptedTypes, maxSizeBytes, maxSizeMB]
  );

  /**
   * Convert HEIC file to JPEG using server-side conversion (more reliable)
   */
  const convertHeicToJpeg = useCallback(async (file: File): Promise<{ file: File; dataUrl: string }> => {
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

      console.log('Server conversion successful:', {
        originalSize: data.originalSize,
        convertedSize: data.convertedSize,
      });

      // Convert data URL back to File for the onUpload callback
      const res = await fetch(data.image);
      const blob = await res.blob();
      const convertedFile = new File(
        [blob],
        file.name.replace(/\.heic$/i, '.jpg').replace(/\.heif$/i, '.jpg'),
        { type: 'image/jpeg' }
      );

      return { file: convertedFile, dataUrl: data.image };
    } catch (err) {
      console.error('HEIC server conversion error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      throw new Error(`Failed to convert image: ${errorMessage}`);
    }
  }, []);

  const processFile = useCallback(
    async (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      setError(null);

      // Check if this is a HEIC file that needs conversion
      const isHeic = 
        file.type === 'image/heic' || 
        file.type === 'image/heif' ||
        file.name.toLowerCase().endsWith('.heic') ||
        file.name.toLowerCase().endsWith('.heif');

      if (isHeic) {
        setIsConverting(true);
        try {
          const { file: convertedFile, dataUrl } = await convertHeicToJpeg(file);
          setSelectedFile(convertedFile);
          setPreview(dataUrl);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to process image');
        } finally {
          setIsConverting(false);
        }
      } else {
        setSelectedFile(file);
        // Create preview for non-HEIC files
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    },
    [validateFile, convertHeicToJpeg]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  const handleRemovePreview = useCallback(() => {
    setPreview(null);
    setSelectedFile(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, []);

  const handleConfirmUpload = useCallback(() => {
    if (selectedFile) {
      onUpload(selectedFile);
    }
  }, [selectedFile, onUpload]);

  const openFilePicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  // Converting state
  if (isConverting) {
    return (
      <div className="w-full">
        <div className="relative rounded-xl border-2 border-border overflow-hidden bg-muted/30">
          <div className="flex flex-col items-center justify-center aspect-[4/3] bg-muted">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-3" />
            <p className="text-sm font-medium text-foreground">Converting image...</p>
            <p className="text-xs text-muted-foreground mt-1">HEIC to JPEG</p>
          </div>
        </div>
      </div>
    );
  }

  // Preview state
  if (preview && selectedFile) {
    return (
      <div className="w-full">
        <div className="relative rounded-xl border-2 border-border overflow-hidden bg-muted/30">
          {/* Preview image */}
          <div className="relative aspect-[4/3]">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-contain bg-black"
            />

            {/* Remove button */}
            <button
              onClick={handleRemovePreview}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
              aria-label="Remove image"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* File info */}
          <div className="p-4 border-t border-border bg-background">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <ImageIcon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-4">
          <button
            onClick={handleRemovePreview}
            className="flex-1 px-4 py-3 rounded-lg border border-border text-foreground font-medium hover:bg-accent transition-colors"
          >
            Choose Different
          </button>
          <button
            onClick={handleConfirmUpload}
            className="flex-1 px-4 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            Scan Image
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Drop zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={openFilePicker}
        className={`
          relative flex flex-col items-center justify-center gap-4
          rounded-xl border-2 border-dashed p-8 cursor-pointer
          transition-all duration-200 min-h-[280px]
          ${
            isDragging
              ? 'border-primary bg-primary/5 scale-[1.02]'
              : 'border-border hover:border-primary/50 hover:bg-accent/50'
          }
          ${error ? 'border-destructive/50' : ''}
        `}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openFilePicker();
          }
        }}
        aria-label="Upload image drop zone"
      >
        {/* Icon */}
        <div
          className={`
            flex h-16 w-16 items-center justify-center rounded-full
            transition-colors
            ${isDragging ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}
          `}
        >
          <Upload className={`h-8 w-8 ${isDragging ? 'animate-bounce' : ''}`} />
        </div>

        {/* Text */}
        <div className="text-center">
          <p className="text-lg font-medium text-foreground">
            {isDragging ? 'Drop image here' : 'Drag and drop an image'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            or click to browse your files
          </p>
        </div>

        {/* Supported formats */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
          {['JPEG', 'PNG', 'WebP', 'HEIC'].map((format) => (
            <span
              key={format}
              className="px-2 py-1 text-xs rounded-md bg-muted text-muted-foreground"
            >
              {format}
            </span>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">Max file size: {maxSizeMB}MB</p>

        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="hidden"
          aria-hidden="true"
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-destructive/10 text-destructive">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Alternative: Camera button for mobile */}
      <div className="mt-6 text-center">
        <p className="text-sm text-muted-foreground mb-3">
          On mobile, you can also take a photo directly
        </p>
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-accent transition-colors cursor-pointer">
          <ImageIcon className="h-4 w-4" />
          Take Photo
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
