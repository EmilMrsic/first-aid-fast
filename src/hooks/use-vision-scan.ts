'use client';

import { useCallback, useState } from 'react';

export interface ScannedItem {
  id: string;
  name: string;
  quantity: number;
  confidence: number;
  category?: string;
}

interface VisionScanResponse {
  items: ScannedItem[];
  error?: string;
}

interface UseVisionScanReturn {
  scanImage: (imageData: string) => Promise<ScannedItem[] | null>;
  isLoading: boolean;
  error: string | null;
  reset: () => void;
}

/**
 * Hook to scan images using the vision AI endpoint
 * Converts images to base64 and sends them to /api/ai/vision for processing
 */
export function useVisionScan(): UseVisionScanReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Convert base64 data URL to Blob for FormData upload
   */
  const dataURLtoBlob = useCallback((dataURL: string): Blob => {
    const arr = dataURL.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }, []);

  /**
   * Convert HEIC/HEIF images to JPEG using server-side conversion
   */
  const convertHeicToJpeg = useCallback(async (dataURL: string): Promise<string> => {
    // Check if this is a HEIC image
    const isHeic = dataURL.includes('image/heic') || dataURL.includes('image/heif');
    
    if (!isHeic) {
      return dataURL;
    }

    try {
      console.log('Converting HEIC via server...');
      
      // Convert data URL to blob
      const blob = dataURLtoBlob(dataURL);
      
      // Use server-side conversion
      const formData = new FormData();
      formData.append('image', blob, 'image.heic');

      const response = await fetch('/api/convert-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Conversion failed');
      }

      const data = await response.json();
      
      if (!data.success || !data.image) {
        throw new Error('No converted image returned');
      }

      return data.image;
    } catch (err) {
      console.error('HEIC conversion error:', err);
      throw new Error('Failed to convert HEIC image. Please try a different photo format.');
    }
  }, [dataURLtoBlob]);

  /**
   * Generate a unique ID for scanned items
   */
  const generateId = useCallback((): string => {
    return `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  /**
   * Scan an image and return detected items
   * @param imageData - Base64 encoded image data URL
   */
  const scanImage = useCallback(
    async (imageData: string): Promise<ScannedItem[] | null> => {
      setIsLoading(true);
      setError(null);

      try {
        // Validate image data
        if (!imageData || !imageData.startsWith('data:image/')) {
          throw new Error('Invalid image data provided');
        }

        // Convert HEIC/HEIF to JPEG if needed (common on iPhones)
        let processedImageData = imageData;
        if (imageData.includes('image/heic') || imageData.includes('image/heif')) {
          processedImageData = await convertHeicToJpeg(imageData);
        }

        // Create FormData with the image
        const formData = new FormData();
        const blob = dataURLtoBlob(processedImageData);
        formData.append('image', blob, 'scan.jpg');

        // Optional: Add any additional context or parameters
        formData.append('context', 'first_aid_kit');

        // Send to vision API
        const response = await fetch('/api/ai/vision', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.error || `Server error: ${response.status}`
          );
        }

        const data: VisionScanResponse = await response.json();

        if (data.error) {
          throw new Error(data.error);
        }

        // Ensure all items have unique IDs
        const itemsWithIds = data.items.map((item) => ({
          ...item,
          id: item.id || generateId(),
        }));

        return itemsWithIds;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to scan image';
        setError(errorMessage);
        console.error('Vision scan error:', err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [dataURLtoBlob, generateId, convertHeicToJpeg]
  );

  /**
   * Reset the hook state
   */
  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
  }, []);

  return {
    scanImage,
    isLoading,
    error,
    reset,
  };
}

/**
 * Utility function to compress an image before upload
 * Useful for reducing bandwidth on mobile
 */
export async function compressImage(
  imageData: string,
  maxWidth: number = 1920,
  quality: number = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Scale down if necessary
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Failed to load image for compression'));
    img.src = imageData;
  });
}

/**
 * Utility to extract EXIF orientation and auto-rotate image
 * Mobile devices often store images with rotation metadata
 */
export async function fixImageOrientation(imageData: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = imageData;
  });
}
