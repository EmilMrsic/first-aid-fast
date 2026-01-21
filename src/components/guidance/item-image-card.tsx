'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { RequiredItem } from '@/types';
import { Check, X, Package, ZoomIn } from 'lucide-react';
import { ExpandedItemModal } from './expanded-item-modal';

interface ItemImageCardProps {
  item: RequiredItem;
  isUsed?: boolean;
  onMarkAsUsed?: () => void;
  className?: string;
}

export function ItemImageCard({
  item,
  isUsed = false,
  onMarkAsUsed,
  className,
}: ItemImageCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const hasImage = item.image_url && !imageError;

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className={cn(
          'relative flex flex-col items-center',
          'p-3 rounded-lg border transition-colors duration-150',
          'focus:outline-none focus:ring-2 focus:ring-primary/50',
          'active:scale-[0.98]',
          item.in_stock
            ? 'bg-[hsl(var(--safe))]/8 border-[hsl(var(--safe))]/20'
            : 'bg-[hsl(var(--critical))]/8 border-[hsl(var(--critical))]/20',
          isUsed && 'opacity-60',
          className
        )}
      >
        <div className="relative w-full aspect-square max-w-[100px] mb-2">
          {hasImage ? (
            <img
              src={item.image_url!}
              alt={item.name}
              className="w-full h-full object-contain rounded-md"
              onError={() => setImageError(true)}
            />
          ) : (
            <div
              className={cn(
                'w-full h-full rounded-md flex items-center justify-center',
                'bg-muted/30'
              )}
            >
              <Package className="w-10 h-10 text-muted-foreground/60" strokeWidth={1.5} />
            </div>
          )}

          {/* Stock status badge */}
          <div
            className={cn(
              'absolute -top-1 -right-1 w-6 h-6 rounded-full',
              'flex items-center justify-center',
              'shadow-sm',
              item.in_stock
                ? 'bg-[hsl(var(--safe))]'
                : 'bg-[hsl(var(--critical))]'
            )}
          >
            {item.in_stock ? (
              <Check className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            ) : (
              <X className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            )}
          </div>

          {/* Zoom indicator */}
          <div
            className={cn(
              'absolute bottom-1 right-1 w-5 h-5 rounded-md',
              'flex items-center justify-center',
              'bg-black/25 backdrop-blur-sm'
            )}
          >
            <ZoomIn className="w-3 h-3 text-white" strokeWidth={2} />
          </div>
        </div>

        <div className="text-center w-full">
          <p className="font-medium text-xs leading-tight line-clamp-2 text-foreground">
            {item.name}
            {item.quantity > 1 && (
              <span className="text-muted-foreground ml-1">x{item.quantity}</span>
            )}
          </p>

          {item.in_stock ? (
            <p className="text-[10px] text-[hsl(var(--safe))] font-medium mt-0.5">
              {item.current_quantity} in kit
            </p>
          ) : (
            <p className="text-[10px] text-[hsl(var(--critical))] font-medium mt-0.5">
              {item.alternative ? `Use: ${item.alternative}` : 'Not in kit'}
            </p>
          )}
        </div>

        {isUsed && (
          <div className="absolute inset-0 rounded-lg bg-[hsl(var(--safe))]/15 flex items-center justify-center">
            <span className="bg-[hsl(var(--safe))] text-white px-2 py-1 rounded-md text-[10px] font-semibold">
              USED
            </span>
          </div>
        )}
      </button>

      <ExpandedItemModal
        item={item}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isUsed={isUsed}
        onMarkAsUsed={onMarkAsUsed}
      />
    </>
  );
}
