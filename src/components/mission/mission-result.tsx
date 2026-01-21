'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { activityConfig } from '@/lib/utils';
import type { MissionReadiness, MissionItem } from '@/types';

interface MissionResultProps {
  result: MissionReadiness;
  onAddToShoppingList?: (items: MissionItem[]) => void;
  onClose?: () => void;
  className?: string;
}

// Icons as components
function CheckCircleIcon({ className }: { className?: string }) {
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
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function AlertTriangleIcon({ className }: { className?: string }) {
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

function LightbulbIcon({ className }: { className?: string }) {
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
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </svg>
  );
}

function ShoppingCartIcon({ className }: { className?: string }) {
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
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </svg>
  );
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-blue-600';
  if (score >= 40) return 'text-yellow-600';
  if (score >= 20) return 'text-orange-600';
  return 'text-red-600';
}

function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-green-50 border-green-200';
  if (score >= 60) return 'bg-blue-50 border-blue-200';
  if (score >= 40) return 'bg-yellow-50 border-yellow-200';
  if (score >= 20) return 'bg-orange-50 border-orange-200';
  return 'bg-red-50 border-red-200';
}

function getPriorityColor(priority: 'required' | 'recommended' | 'optional'): 'destructive' | 'warning' | 'secondary' {
  switch (priority) {
    case 'required':
      return 'destructive';
    case 'recommended':
      return 'warning';
    case 'optional':
      return 'secondary';
  }
}

function getPriorityLabel(priority: 'required' | 'recommended' | 'optional'): string {
  switch (priority) {
    case 'required':
      return 'Required';
    case 'recommended':
      return 'Recommended';
    case 'optional':
      return 'Nice to Have';
  }
}

export function MissionResult({
  result,
  onAddToShoppingList,
  onClose,
  className,
}: MissionResultProps) {
  const activityInfo = activityConfig[result.mission.activity];
  const missingRequired = result.missing_items.filter((i) => i.priority === 'required');
  const missingRecommended = result.missing_items.filter((i) => i.priority === 'recommended');
  const missingOptional = result.missing_items.filter((i) => i.priority === 'optional');

  const handleAddAllMissing = () => {
    if (onAddToShoppingList) {
      onAddToShoppingList(result.missing_items);
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header with Score */}
      <Card className={cn('border-2', getScoreBgColor(result.score))}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-4xl">{activityInfo?.icon || '📋'}</span>
              <div>
                <h2 className="text-xl font-bold">
                  {activityInfo?.label || result.mission.activity}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {result.mission.duration === 'day' && 'Day Trip'}
                  {result.mission.duration === 'weekend' && 'Weekend'}
                  {result.mission.duration === 'week_plus' && 'Week+'}
                  {' • '}
                  {result.mission.party_size} {result.mission.party_size === 1 ? 'person' : 'people'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className={cn('text-4xl font-bold', getScoreColor(result.score))}>
                {result.score}
              </div>
              <div className="text-sm text-muted-foreground">Readiness Score</div>
            </div>
          </div>
          <div className="mt-4">
            <Progress value={result.score} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Warnings Section */}
      {result.warnings.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-orange-700">
              <AlertTriangleIcon />
              Activity Warnings ({result.warnings.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.warnings.map((warning, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm text-orange-800"
                >
                  <span className="text-orange-500 mt-0.5">•</span>
                  {warning}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Ready Items Section */}
      {result.ready_items.length > 0 && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-green-700">
              <CheckCircleIcon />
              Ready Items ({result.ready_items.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {result.ready_items.map((item) => (
                <Badge key={item.id} variant="success" className="text-sm">
                  {item.name}
                  {item.quantity > 1 && ` (${item.quantity})`}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Missing Items Section */}
      {result.missing_items.length > 0 && (
        <Card className="border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-red-700">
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
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              Missing Items ({result.missing_items.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Required Items */}
            {missingRequired.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-red-600">Required</h4>
                <div className="space-y-2">
                  {missingRequired.map((item, index) => (
                    <MissingItemRow key={index} item={item} />
                  ))}
                </div>
              </div>
            )}

            {/* Recommended Items */}
            {missingRecommended.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-yellow-600">Recommended</h4>
                <div className="space-y-2">
                  {missingRecommended.map((item, index) => (
                    <MissingItemRow key={index} item={item} />
                  ))}
                </div>
              </div>
            )}

            {/* Optional Items */}
            {missingOptional.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-600">Nice to Have</h4>
                <div className="space-y-2">
                  {missingOptional.map((item, index) => (
                    <MissingItemRow key={index} item={item} />
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Pro Tips Section */}
      {result.pro_tips.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-blue-700">
              <LightbulbIcon />
              Pro Tips
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.pro_tips.map((tip, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm text-blue-800"
                >
                  <span className="text-blue-500 mt-0.5">💡</span>
                  {tip}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Estimated Cost & Action */}
      {result.missing_items.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Estimated cost to fill gaps</p>
                <p className="text-2xl font-bold">${result.estimated_cost.toFixed(2)}</p>
              </div>
              <Badge variant="outline" className="text-lg px-3 py-1">
                {result.missing_items.length} items needed
              </Badge>
            </div>
            {onAddToShoppingList && (
              <Button
                onClick={handleAddAllMissing}
                className="w-full"
                size="lg"
              >
                <ShoppingCartIcon className="mr-2" />
                Add All Missing to Shopping List
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Close Button */}
      {onClose && (
        <Button variant="outline" onClick={onClose} className="w-full">
          Close
        </Button>
      )}
    </div>
  );
}

function MissingItemRow({ item }: { item: MissionItem }) {
  return (
    <div className="flex items-start justify-between p-3 rounded-lg bg-white border">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">{item.name}</span>
          <Badge variant={getPriorityColor(item.priority)} className="text-xs">
            {getPriorityLabel(item.priority)}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-1 truncate">{item.reason}</p>
      </div>
      <div className="text-right ml-3">
        <span className="text-sm font-medium">${item.estimated_price.toFixed(2)}</span>
      </div>
    </div>
  );
}
