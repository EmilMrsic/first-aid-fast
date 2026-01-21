'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScoreCircle } from '@/components/readiness/score-circle';
import { ScoreBreakdown } from '@/components/readiness/score-breakdown';
import { BlockersList } from '@/components/readiness/blockers-list';
import { SuggestionsList } from '@/components/readiness/suggestions-list';
import { MissionCheck } from '@/components/mission/mission-check';
import { MissionResult } from '@/components/mission/mission-result';
import { useReadiness } from '@/hooks/use-readiness';
import { useMission } from '@/hooks/use-mission';
import { cn } from '@/lib/utils';
import { ChevronLeft, Compass, Lightbulb, Shield } from 'lucide-react';
import type { MissionItem, ActivityType } from '@/types';

export default function ReadinessPage() {
  const readiness = useReadiness();
  const { analyze, result: missionResult, isLoading: missionLoading, reset: resetMission } = useMission();
  const [showMissionResult, setShowMissionResult] = useState(false);

  const handleMissionCheck = async (mission: {
    activity: ActivityType;
    custom_description: string | null;
    duration: 'day' | 'weekend' | 'week_plus';
    party_size: number;
  }) => {
    await analyze(mission);
    setShowMissionResult(true);
  };

  const handleAddToShoppingList = (item: string) => {
    console.log('Add to shopping list:', item);
  };

  const handleAddAllMissingToShoppingList = (items: MissionItem[]) => {
    console.log('Add all missing to shopping list:', items.map((i) => i.name));
  };

  const handleCloseMissionResult = () => {
    setShowMissionResult(false);
    resetMission();
  };

  // Show mission result
  if (showMissionResult && missionResult) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={handleCloseMissionResult}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="text-sm font-medium">Back</span>
          </button>
        </div>
        <div>
          <h1 className="font-display text-2xl font-semibold">Mission Analysis</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Based on your activity and kit inventory
          </p>
        </div>
        <MissionResult
          result={missionResult}
          onAddToShoppingList={handleAddAllMissingToShoppingList}
          onClose={handleCloseMissionResult}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold">Kit Readiness</h1>
            <p className="text-muted-foreground text-sm">
              Track your preparedness score
            </p>
          </div>
        </div>
      </div>

      {/* Score Overview Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-center gap-8">
            {/* Score Circle */}
            <div className="flex-shrink-0">
              <ScoreCircle
                score={readiness.overall}
                grade={readiness.grade}
                size="lg"
              />
            </div>

            {/* Breakdown */}
            <div className="flex-1 w-full">
              <h3 className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                Score Breakdown
              </h3>
              <ScoreBreakdown breakdown={readiness.breakdown} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Blockers Section */}
      <BlockersList blockers={readiness.blockers} />

      {/* Suggestions Section */}
      <SuggestionsList
        suggestions={readiness.suggestions}
        onAddToShoppingList={handleAddToShoppingList}
      />

      {/* Mission Check Section */}
      <Card className="border-primary/20 bg-primary/[0.02]">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Compass className="h-5 w-5 text-primary" />
            </div>
            <span className="font-display text-base font-semibold">Planning an Activity?</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Check if your kit is ready for a specific activity. We&apos;ll analyze
            your inventory against activity-specific requirements.
          </p>
          <MissionCheck onCheck={handleMissionCheck} isLoading={missionLoading} />
        </CardContent>
      </Card>

      {/* Quick Tips Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--info))]/10">
              <Lightbulb className="h-5 w-5 text-[hsl(var(--info))]" />
            </div>
            <span className="font-display text-base font-semibold">Quick Tips</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {[
              { title: 'Check expiration dates monthly', desc: 'Expired items may be ineffective' },
              { title: 'Replace items after use', desc: 'Get restocking reminders' },
              { title: 'Keep critical items stocked', desc: 'Tourniquet, CPR mask save lives' },
              { title: 'Customize for activities', desc: 'Use mission check before adventures' },
            ].map((tip, i) => (
              <li key={i} className="flex items-start gap-3">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[hsl(var(--safe))]/10 mt-0.5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="h-3 w-3 text-[hsl(var(--safe))]"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <div>
                  <span className="text-sm font-medium">{tip.title}</span>
                  <span className="text-sm text-muted-foreground"> — {tip.desc}</span>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
