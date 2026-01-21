'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Phone, X } from 'lucide-react';

interface Floating911Props {
  minimized?: boolean;
  className?: string;
}

export function Floating911({ minimized: initialMinimized = false, className }: Floating911Props) {
  const [minimized, setMinimized] = useState(initialMinimized);

  if (minimized) {
    return (
      <button
        onClick={() => setMinimized(false)}
        className={cn(
          'fixed bottom-6 right-6 z-50',
          'h-12 w-12 rounded-lg',
          'bg-[hsl(var(--emergency-critical))] text-white',
          'flex items-center justify-center',
          'shadow-md',
          'transition-all duration-150',
          'hover:bg-[hsl(var(--emergency-critical))]/90',
          'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-critical))]/50',
          className
        )}
        aria-label="Show 911 call button"
      >
        <Phone className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div
      className={cn(
        'fixed bottom-6 right-6 z-50',
        'flex items-center gap-2',
        className
      )}
    >
      {/* Minimize button */}
      <button
        onClick={() => setMinimized(true)}
        className={cn(
          'h-10 w-10 rounded-lg',
          'bg-[hsl(var(--emergency-bg-elevated))] text-[hsl(var(--emergency-text-secondary))]',
          'border border-[hsl(var(--emergency-text-muted))]/20',
          'flex items-center justify-center',
          'transition-colors duration-150',
          'hover:bg-[hsl(var(--emergency-bg-card))] hover:text-[hsl(var(--emergency-text))]',
          'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-accent))]/50'
        )}
        aria-label="Minimize 911 button"
      >
        <X className="h-4 w-4" />
      </button>

      {/* Main 911 button - Prominent, clinical */}
      <a
        href="tel:911"
        className="floating-911"
        aria-label="Call 911"
      >
        <div className="flex flex-col items-center justify-center gap-0.5">
          <Phone className="h-5 w-5" strokeWidth={2.5} />
          <span className="text-[10px] font-bold tracking-wide">911</span>
        </div>
      </a>
    </div>
  );
}
