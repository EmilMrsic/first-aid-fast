'use client';

import { useEffect, useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import type { RequiredItem } from '@/types';
import { X, Check, Package, CheckCircle2, AlertTriangle } from 'lucide-react';

interface ExpandedItemModalProps {
  item: RequiredItem;
  isOpen: boolean;
  onClose: () => void;
  isUsed?: boolean;
  onMarkAsUsed?: () => void;
}

export function ExpandedItemModal({
  item,
  isOpen,
  onClose,
  isUsed = false,
  onMarkAsUsed,
}: ExpandedItemModalProps) {
  const [imageError, setImageError] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const hasImage = item.image_url && !imageError;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      <div
        className={cn(
          'relative w-full max-w-md mx-4',
          'bg-background rounded-2xl overflow-hidden',
          'shadow-2xl',
          'animate-in fade-in zoom-in-95 duration-200'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className={cn(
            'absolute top-3 right-3 z-10',
            'w-10 h-10 rounded-full',
            'bg-black/50 hover:bg-black/70',
            'flex items-center justify-center',
            'transition-colors duration-200'
          )}
          aria-label="Close"
        >
          <X className="w-6 h-6 text-white" />
        </button>

        <div
          className={cn(
            'relative w-full aspect-square',
            'bg-gradient-to-br',
            item.in_stock
              ? 'from-green-100 to-green-50 dark:from-green-900/30 dark:to-green-950/30'
              : 'from-red-100 to-red-50 dark:from-red-900/30 dark:to-red-950/30'
          )}
        >
          {hasImage ? (
            <img
              src={item.image_url!}
              alt={item.name}
              className="w-full h-full object-contain p-8"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="w-32 h-32 text-muted-foreground/50" />
            </div>
          )}

          <div
            className={cn(
              'absolute top-4 left-4',
              'px-3 py-1.5 rounded-full',
              'text-sm font-semibold',
              item.in_stock
                ? 'bg-green-500 text-white'
                : 'bg-red-500 text-white'
            )}
          >
            {item.in_stock ? (
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                In Your Kit
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Not Available
              </span>
            )}
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="text-center">
            <h2 className="text-2xl font-bold">
              {item.name}
              {item.quantity > 1 && (
                <span className="text-muted-foreground ml-2 text-lg">
                  ×{item.quantity} needed
                </span>
              )}
            </h2>

            {item.description && (
              <p className="text-muted-foreground mt-2">{item.description}</p>
            )}
          </div>

          {item.in_stock ? (
            <div
              className={cn(
                'flex items-center justify-center gap-3 p-4 rounded-xl',
                'bg-green-50 dark:bg-green-950/30',
                'border border-green-200 dark:border-green-800'
              )}
            >
              <Check className="w-6 h-6 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-semibold text-green-800 dark:text-green-200">
                  {item.current_quantity} available in your kit
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  Find this item and grab it
                </p>
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'p-4 rounded-xl',
                'bg-red-50 dark:bg-red-950/30',
                'border border-red-200 dark:border-red-800'
              )}
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
                <div>
                  <p className="font-semibold text-red-800 dark:text-red-200">
                    Not in your kit
                  </p>
                  {item.alternative && (
                    <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                      <span className="font-medium">Use instead:</span>{' '}
                      {item.alternative}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            {item.in_stock && onMarkAsUsed && (
              <button
                onClick={() => {
                  onMarkAsUsed();
                  onClose();
                }}
                disabled={isUsed}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2',
                  'py-4 px-6 rounded-xl',
                  'text-lg font-semibold',
                  'transition-all duration-200',
                  isUsed
                    ? 'bg-green-600 text-white cursor-default'
                    : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                )}
              >
                {isUsed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Marked as Used
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Got It
                  </>
                )}
              </button>
            )}

            <button
              onClick={onClose}
              className={cn(
                'flex-1 flex items-center justify-center gap-2',
                'py-4 px-6 rounded-xl',
                'text-lg font-semibold',
                'bg-secondary hover:bg-secondary/80 text-secondary-foreground',
                'transition-all duration-200',
                !item.in_stock && 'w-full'
              )}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
