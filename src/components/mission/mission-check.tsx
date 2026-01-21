'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { activityConfig } from '@/lib/utils';
import type { ActivityType } from '@/types';

interface MissionCheckProps {
  onCheck: (mission: {
    activity: ActivityType;
    custom_description: string | null;
    duration: 'day' | 'weekend' | 'week_plus';
    party_size: number;
  }) => void;
  isLoading?: boolean;
  trigger?: React.ReactNode;
}

const DURATION_OPTIONS = [
  { value: 'day' as const, label: 'Day Trip', description: 'Up to 24 hours' },
  { value: 'weekend' as const, label: 'Weekend', description: '2-3 days' },
  { value: 'week_plus' as const, label: 'Week+', description: '7+ days' },
];

export function MissionCheck({ onCheck, isLoading, trigger }: MissionCheckProps) {
  const [open, setOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<ActivityType | null>(null);
  const [customDescription, setCustomDescription] = useState('');
  const [duration, setDuration] = useState<'day' | 'weekend' | 'week_plus'>('day');
  const [partySize, setPartySize] = useState(1);

  const activities = Object.entries(activityConfig) as [ActivityType, { label: string; icon: string }][];

  const handleSubmit = () => {
    if (!selectedActivity) return;

    onCheck({
      activity: selectedActivity,
      custom_description: customDescription || null,
      duration,
      party_size: partySize,
    });
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      // Reset form when closing
      setSelectedActivity(null);
      setCustomDescription('');
      setDuration('day');
      setPartySize(1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="w-full" size="lg">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5 mr-2"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
            Check Mission Readiness
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Mission Readiness Check</DialogTitle>
          <DialogDescription>
            Tell us about your upcoming activity and we will analyze if your kit is ready.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Activity Selection */}
          <div className="space-y-3">
            <Label>Activity Type</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {activities.map(([key, config]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedActivity(key)}
                  className={cn(
                    'flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all',
                    selectedActivity === key
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  )}
                >
                  <span className="text-2xl mb-1">{config.icon}</span>
                  <span className="text-xs font-medium text-center">{config.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Activity Description */}
          <div className="space-y-2">
            <Label htmlFor="custom-description">
              Activity Details (Optional)
            </Label>
            <Input
              id="custom-description"
              placeholder="E.g., 5-mile mountain trail with river crossing"
              value={customDescription}
              onChange={(e) => setCustomDescription(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Add specifics for more accurate recommendations
            </p>
          </div>

          {/* Duration Selection */}
          <div className="space-y-3">
            <Label>Duration</Label>
            <div className="grid grid-cols-3 gap-2">
              {DURATION_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDuration(option.value)}
                  className={cn(
                    'flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all',
                    duration === option.value
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  )}
                >
                  <span className="text-sm font-medium">{option.label}</span>
                  <span className="text-xs text-muted-foreground">{option.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Party Size */}
          <div className="space-y-2">
            <Label htmlFor="party-size">Party Size</Label>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setPartySize(Math.max(1, partySize - 1))}
                disabled={partySize <= 1}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </Button>
              <div className="flex items-center gap-2">
                <Input
                  id="party-size"
                  type="number"
                  min={1}
                  max={20}
                  value={partySize}
                  onChange={(e) => setPartySize(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                  className="w-20 text-center"
                />
                <span className="text-sm text-muted-foreground">
                  {partySize === 1 ? 'person' : 'people'}
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setPartySize(Math.min(20, partySize + 1))}
                disabled={partySize >= 20}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </Button>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={!selectedActivity || isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Analyzing...
            </>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 mr-2"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              Check Readiness
            </>
          )}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
