'use client';

import { useCallback, useState } from 'react';

interface EnhanceImageResult {
  success: boolean;
  itemName: string;
  image: string; // base64 data URL
  originalSize: number;
  targetSize: number;
  message: string;
}

interface EnhanceImageError {
  error: string;
  code?: string;
  identified?: boolean;
}

interface UseEnhanceImageReturn {
  enhanceImage: (imageData: string) => Promise<string | null>;
  isProcessing: boolean;
  error: string | null;
  itemName: string | null;
  reset: () => void;
}

/**
 * Target size for product images (matches existing images)
 */
const TARGET_SIZE = 500;

/**
 * Hook to enhance user photos into product-style images
 * Uses the /api/ai/enhance-image endpoint
 */
export function useEnhanceImage(): UseEnhanceImageReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [itemName, setItemName] = useState<string | null>(null);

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
   * Resize an image to the target dimensions (500x500)
   */
  const resizeImage = useCallback((imageDataUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = TARGET_SIZE;
        canvas.height = TARGET_SIZE;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        // Draw the image scaled to fit the canvas
        ctx.drawImage(img, 0, 0, TARGET_SIZE, TARGET_SIZE);
        
        // Convert to JPEG for smaller file size
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = () => reject(new Error('Failed to load image for resizing'));
      img.src = imageDataUrl;
    });
  }, []);

  /**
   * Enhance a user photo into a product-style image
   * @param imageData - Base64 encoded image data URL
   * @returns The enhanced image as a base64 data URL, or null if failed
   */
  const enhanceImage = useCallback(
    async (imageData: string): Promise<string | null> => {
      setIsProcessing(true);
      setError(null);
      setItemName(null);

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
        formData.append('image', blob, 'photo.jpg');

        // Send to enhance API
        const response = await fetch('/api/ai/enhance-image', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          const errorData = data as EnhanceImageError;
          throw new Error(errorData.error || `Server error: ${response.status}`);
        }

        const result = data as EnhanceImageResult;

        if (!result.success || !result.image) {
          throw new Error('Failed to generate product image');
        }

        // Store the identified item name
        setItemName(result.itemName);

        // Resize the image to 500x500
        const resizedImage = await resizeImage(result.image);

        return resizedImage;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to enhance image';
        setError(errorMessage);
        console.error('Enhance image error:', err);
        return null;
      } finally {
        setIsProcessing(false);
      }
    },
    [dataURLtoBlob, resizeImage, convertHeicToJpeg]
  );

  /**
   * Reset the hook state
   */
  const reset = useCallback(() => {
    setIsProcessing(false);
    setError(null);
    setItemName(null);
  }, []);

  return {
    enhanceImage,
    isProcessing,
    error,
    itemName,
    reset,
  };
}
