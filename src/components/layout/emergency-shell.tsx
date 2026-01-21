'use client';

import { cn } from '@/lib/utils';
import { Floating911 } from '@/components/emergency/floating-911';

interface EmergencyShellProps {
  children: React.ReactNode;
  showFloating911?: boolean;
  className?: string;
}

/**
 * Emergency Shell Layout
 * Medical Professional design for crisis mode:
 * - Dark clinical background for focus
 * - High contrast for readability
 * - Clear visual hierarchy
 * - Floating 911 button always accessible
 * - Larger touch targets for steady guidance
 */
export function EmergencyShell({
  children,
  showFloating911 = true,
  className,
}: EmergencyShellProps) {
  return (
    <div
      className={cn(
        'emergency-mode',
        'min-h-screen',
        'bg-[hsl(var(--emergency-bg))]',
        'text-[hsl(var(--emergency-text))]',
        className
      )}
    >
      {/* Content */}
      <div className="relative">
        {children}
      </div>

      {/* Persistent 911 button */}
      {showFloating911 && <Floating911 />}
    </div>
  );
}
