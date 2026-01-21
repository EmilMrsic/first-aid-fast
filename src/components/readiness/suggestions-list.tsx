'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SuggestionsListProps {
  suggestions: string[];
  onAddToShoppingList?: (item: string) => void;
  className?: string;
}

// Lightbulb icon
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

// Plus icon
function PlusIcon({ className }: { className?: string }) {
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
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

// Check icon
function CheckIcon({ className }: { className?: string }) {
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
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function extractItemFromSuggestion(suggestion: string): string | null {
  // Try to extract item name from common suggestion patterns
  const patterns = [
    /^Restock (.+?)(?: \(|$)/i,
    /^Replace (.+?)(?: —|$)/i,
    /^Add (.+?)(?: for|$)/i,
    /^Consider adding (?:a |an )?(.+?)(?: for|$)/i,
  ];

  for (const pattern of patterns) {
    const match = suggestion.match(pattern);
    if (match) {
      return match[1].trim();
    }
  }

  return null;
}

function SuggestionItem({
  suggestion,
  onAddToShoppingList,
}: {
  suggestion: string;
  onAddToShoppingList?: (item: string) => void;
}) {
  const [added, setAdded] = useState(false);
  const extractedItem = extractItemFromSuggestion(suggestion);

  const handleAdd = () => {
    if (extractedItem && onAddToShoppingList) {
      onAddToShoppingList(extractedItem);
      setAdded(true);
      // Reset after 2 seconds
      setTimeout(() => setAdded(false), 2000);
    }
  };

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-white/80 border border-amber-200 hover:bg-white transition-colors">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
          <LightbulbIcon className="w-4 h-4 text-amber-600" />
        </div>
        <span className="text-sm text-amber-800 truncate">{suggestion}</span>
      </div>
      {extractedItem && onAddToShoppingList && (
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'ml-2 flex-shrink-0',
            added
              ? 'text-green-600 hover:text-green-700 hover:bg-green-50'
              : 'text-amber-600 hover:text-amber-700 hover:bg-amber-100'
          )}
          onClick={handleAdd}
          disabled={added}
        >
          {added ? (
            <>
              <CheckIcon className="mr-1" />
              Added
            </>
          ) : (
            <>
              <PlusIcon className="mr-1" />
              Add to List
            </>
          )}
        </Button>
      )}
    </div>
  );
}

export function SuggestionsList({
  suggestions,
  onAddToShoppingList,
  className,
}: SuggestionsListProps) {
  if (suggestions.length === 0) {
    return (
      <Card className={cn('border-gray-200', className)}>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2 text-gray-700">
            <LightbulbIcon />
            Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No suggestions at this time. Your kit looks well-maintained!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('border-amber-200 bg-amber-50', className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2 text-amber-700">
          <LightbulbIcon />
          Suggestions ({suggestions.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {suggestions.map((suggestion, index) => (
          <SuggestionItem
            key={index}
            suggestion={suggestion}
            onAddToShoppingList={onAddToShoppingList}
          />
        ))}
      </CardContent>
    </Card>
  );
}
