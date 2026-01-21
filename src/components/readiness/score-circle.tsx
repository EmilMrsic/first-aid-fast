'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface ScoreCircleProps {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeConfig = {
  sm: {
    container: 'w-24 h-24',
    strokeWidth: 5,
    radius: 40,
    fontSize: 'text-2xl',
    gradeSize: 'text-[10px] px-1.5 py-0.5',
  },
  md: {
    container: 'w-36 h-36',
    strokeWidth: 6,
    radius: 60,
    fontSize: 'text-4xl',
    gradeSize: 'text-xs px-2 py-0.5',
  },
  lg: {
    container: 'w-48 h-48',
    strokeWidth: 8,
    radius: 84,
    fontSize: 'text-5xl',
    gradeSize: 'text-sm px-2.5 py-1',
  },
};

// Swiss Emergency grade colors - clinical, precise
const gradeColors = {
  A: {
    stroke: 'hsl(152, 60%, 36%)', // --safe
    text: 'text-[hsl(152,60%,36%)]',
    bg: 'bg-[hsl(152,60%,36%)]/10',
    border: 'border-[hsl(152,60%,36%)]/30',
  },
  B: {
    stroke: 'hsl(210, 60%, 50%)', // --info
    text: 'text-[hsl(210,60%,50%)]',
    bg: 'bg-[hsl(210,60%,50%)]/10',
    border: 'border-[hsl(210,60%,50%)]/30',
  },
  C: {
    stroke: 'hsl(38, 95%, 50%)', // --warning
    text: 'text-[hsl(38,95%,50%)]',
    bg: 'bg-[hsl(38,95%,50%)]/10',
    border: 'border-[hsl(38,95%,50%)]/30',
  },
  D: {
    stroke: 'hsl(25, 95%, 53%)', // --alert-orange
    text: 'text-[hsl(25,95%,53%)]',
    bg: 'bg-[hsl(25,95%,53%)]/10',
    border: 'border-[hsl(25,95%,53%)]/30',
  },
  F: {
    stroke: 'hsl(0, 72%, 51%)', // --critical
    text: 'text-[hsl(0,72%,51%)]',
    bg: 'bg-[hsl(0,72%,51%)]/10',
    border: 'border-[hsl(0,72%,51%)]/30',
  },
};

export function ScoreCircle({
  score,
  grade,
  size = 'md',
  className,
}: ScoreCircleProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);

  const config = sizeConfig[size];
  const colors = gradeColors[grade];

  // Calculate SVG properties
  const viewBoxSize = size === 'lg' ? 200 : size === 'md' ? 140 : 100;
  const center = viewBoxSize / 2;
  const circumference = 2 * Math.PI * config.radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Animate score on mount and when score changes
  useEffect(() => {
    setIsAnimating(true);
    setAnimatedScore(0);

    const duration = 1200;
    const steps = 60;
    const stepDuration = duration / steps;
    const increment = score / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        setAnimatedScore(score);
        setIsAnimating(false);
        clearInterval(timer);
      } else {
        // Ease out cubic
        const progress = currentStep / steps;
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        setAnimatedScore(Math.round(easedProgress * score));
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [score]);

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        className={cn(config.container, 'transform -rotate-90')}
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      >
        {/* Background circle - subtle */}
        <circle
          cx={center}
          cy={center}
          r={config.radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={config.strokeWidth}
          className="text-muted/30"
        />
        {/* Progress circle - animated */}
        <circle
          cx={center}
          cy={center}
          r={config.radius}
          fill="none"
          stroke={colors.stroke}
          strokeWidth={config.strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{
            strokeDashoffset: isAnimating ? circumference : strokeDashoffset,
            transition: 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {/* Score number */}
        <span
          className={cn(
            'font-display font-bold tabular-nums tracking-tight',
            config.fontSize,
            colors.text
          )}
        >
          {animatedScore}
        </span>
        {/* Grade badge */}
        <span
          className={cn(
            'font-medium rounded border mt-1',
            config.gradeSize,
            colors.text,
            colors.bg,
            colors.border
          )}
        >
          {grade}
        </span>
      </div>
    </div>
  );
}
