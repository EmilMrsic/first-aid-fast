'use client';

import { useState } from 'react';
import { CameraScanner } from '@/components/kit/camera-scanner';
import { ImageUpload } from '@/components/kit/image-upload';
import { ScanResults } from '@/components/kit/scan-results';
import { useVisionScan, type ScannedItem } from '@/hooks/use-vision-scan';
import { Camera, Upload, ArrowLeft } from 'lucide-react';

type ScanMode = 'select' | 'camera' | 'upload';

export default function ScanPage() {
  const [mode, setMode] = useState<ScanMode>('select');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);

  const { scanImage, isLoading, error, reset } = useVisionScan();

  const handleImageCapture = async (imageData: string) => {
    setCapturedImage(imageData);
    const items = await scanImage(imageData);
    if (items) {
      setScannedItems(items);
    }
  };

  const handleFileUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target?.result as string;
      setCapturedImage(imageData);
      const items = await scanImage(imageData);
      if (items) {
        setScannedItems(items);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setCapturedImage(null);
    setScannedItems([]);
    reset();
    setMode('select');
  };

  const handleBack = () => {
    if (scannedItems.length > 0 || capturedImage) {
      handleReset();
    } else {
      setMode('select');
    }
  };

  // Show results if we have scanned items
  if (scannedItems.length > 0 && capturedImage) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-14 items-center gap-4 px-4">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Scan Again
            </button>
            <h1 className="flex-1 text-center text-lg font-semibold">Scan Results</h1>
            <div className="w-20" /> {/* Spacer for centering */}
          </div>
        </header>

        <main className="container mx-auto max-w-2xl p-4">
          {/* Preview of scanned image */}
          <div className="mb-6 overflow-hidden rounded-lg border border-border">
            <img
              src={capturedImage}
              alt="Scanned kit"
              className="w-full h-48 object-cover"
            />
          </div>

          <ScanResults
            items={scannedItems}
            onItemsChange={setScannedItems}
          />
        </main>
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-lg font-medium text-foreground">Analyzing your kit...</p>
        <p className="text-sm text-muted-foreground mt-2">
          Our AI is identifying items in your first aid kit
        </p>
        {capturedImage && (
          <div className="mt-6 w-full max-w-xs overflow-hidden rounded-lg border border-border">
            <img
              src={capturedImage}
              alt="Scanned kit"
              className="w-full h-32 object-cover opacity-50"
            />
          </div>
        )}
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
          <span className="text-3xl">!</span>
        </div>
        <p className="text-lg font-medium text-foreground mb-2">Something went wrong</p>
        <p className="text-sm text-muted-foreground text-center max-w-xs mb-6">{error}</p>
        <button
          onClick={handleReset}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Camera mode
  if (mode === 'camera') {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-14 items-center gap-4 px-4">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <h1 className="flex-1 text-center text-lg font-semibold">Camera Scanner</h1>
            <div className="w-12" />
          </div>
        </header>

        <main className="container mx-auto max-w-2xl">
          <CameraScanner onCapture={handleImageCapture} />
        </main>
      </div>
    );
  }

  // Upload mode
  if (mode === 'upload') {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-14 items-center gap-4 px-4">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <h1 className="flex-1 text-center text-lg font-semibold">Upload Photo</h1>
            <div className="w-12" />
          </div>
        </header>

        <main className="container mx-auto max-w-2xl p-4">
          <ImageUpload onUpload={handleFileUpload} />
        </main>
      </div>
    );
  }

  // Mode selection (default)
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center justify-center px-4">
          <h1 className="text-lg font-semibold">Scan Your Kit</h1>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl p-4">
        <div className="mb-8 text-center">
          <p className="text-muted-foreground">
            Take a photo of your first aid kit or upload an existing image to automatically identify and catalog your supplies.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Camera option */}
          <button
            onClick={() => setMode('camera')}
            className="group relative flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-border bg-card p-8 transition-all hover:border-primary hover:bg-accent"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110">
              <Camera className="h-8 w-8" />
            </div>
            <div className="text-center">
              <h2 className="text-lg font-semibold text-foreground">Use Camera</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Take a photo with your device camera
              </p>
            </div>
          </button>

          {/* Upload option */}
          <button
            onClick={() => setMode('upload')}
            className="group relative flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-border bg-card p-8 transition-all hover:border-primary hover:bg-accent"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110">
              <Upload className="h-8 w-8" />
            </div>
            <div className="text-center">
              <h2 className="text-lg font-semibold text-foreground">Upload Photo</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Select an existing photo from your device
              </p>
            </div>
          </button>
        </div>

        <div className="mt-8 rounded-lg bg-muted/50 p-4">
          <h3 className="font-medium text-foreground mb-2">Tips for best results:</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>- Lay out items on a flat, contrasting surface</li>
            <li>- Ensure good lighting (natural light works best)</li>
            <li>- Include all items you want to catalog in the frame</li>
            <li>- Keep labels visible when possible</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
