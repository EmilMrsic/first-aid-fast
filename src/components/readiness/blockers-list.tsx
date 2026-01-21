'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface BlockersListProps {
  blockers: string[];
  className?: string;
}

// Warning icon component
function WarningIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('w-5 h-5', className)}
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

// Arrow right icon
function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('w-4 h-4', className)}
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function getBlockerLink(blocker: string): string {
  // Determine where to link based on blocker content
  if (
    blocker.toLowerCase().includes('expired') ||
    blocker.toLowerCase().includes('expir')
  ) {
    return '/kit?filter=expired';
  }
  if (
    blocker.toLowerCase().includes('out of stock') ||
    blocker.toLowerCase().includes('depleted')
  ) {
    return '/kit?filter=out-of-stock';
  }
  if (blocker.toLowerCase().includes('critical')) {
    return '/kit?filter=critical';
  }
  if (blocker.toLowerCase().includes('no items in')) {
    return '/kit/add';
  }
  return '/kit';
}

export function BlockersList({ blockers, className }: BlockersListProps) {
  if (blockers.length === 0) {
    return (
      <Card className={cn('border-green-200 bg-green-50', className)}>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2 text-green-700">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            No Critical Issues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-green-600">
            Your first aid kit has no blocking issues. Great job keeping it ready!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('border-red-200 bg-red-50', className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2 text-red-700">
          <WarningIcon />
          Critical Issues ({blockers.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {blockers.map((blocker, index) => (
          <Link
            key={index}
            href={getBlockerLink(blocker)}
            className="flex items-center justify-between p-3 rounded-lg bg-white/80 border border-red-200 hover:bg-white hover:border-red-300 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                <WarningIcon className="w-4 h-4 text-red-600" />
              </div>
              <span className="text-sm font-medium text-red-800">{blocker}</span>
            </div>
            <ArrowRightIcon className="text-red-400 group-hover:text-red-600 group-hover:translate-x-1 transition-all" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
