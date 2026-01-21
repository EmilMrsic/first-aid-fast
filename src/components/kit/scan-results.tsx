'use client';

import { useCallback, useState } from 'react';
import {
  Check,
  Edit2,
  Plus,
  Minus,
  X,
  Package,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import type { ScannedItem } from '@/hooks/use-vision-scan';

interface ScanResultsProps {
  items: ScannedItem[];
  onItemsChange: (items: ScannedItem[]) => void;
}

interface EditingState {
  id: string;
  field: 'name' | 'quantity';
}

export function ScanResults({ items, onItemsChange }: ScanResultsProps) {
  const [editing, setEditing] = useState<EditingState | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [addedItems, setAddedItems] = useState<Set<string>>(new Set());
  const [addingItems, setAddingItems] = useState<Set<string>>(new Set());
  const [isAddingAll, setIsAddingAll] = useState(false);

  // Start editing an item
  const startEditing = useCallback(
    (itemId: string, field: 'name' | 'quantity', currentValue: string | number) => {
      setEditing({ id: itemId, field });
      setEditValue(String(currentValue));
    },
    []
  );

  // Save edit
  const saveEdit = useCallback(() => {
    if (!editing) return;

    const updatedItems = items.map((item) => {
      if (item.id === editing.id) {
        if (editing.field === 'name') {
          return { ...item, name: editValue.trim() || item.name };
        } else if (editing.field === 'quantity') {
          const quantity = parseInt(editValue, 10);
          return { ...item, quantity: isNaN(quantity) || quantity < 1 ? 1 : quantity };
        }
      }
      return item;
    });

    onItemsChange(updatedItems);
    setEditing(null);
    setEditValue('');
  }, [editing, editValue, items, onItemsChange]);

  // Cancel edit
  const cancelEdit = useCallback(() => {
    setEditing(null);
    setEditValue('');
  }, []);

  // Handle key press in edit input
  const handleEditKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        saveEdit();
      } else if (e.key === 'Escape') {
        cancelEdit();
      }
    },
    [saveEdit, cancelEdit]
  );

  // Increment/decrement quantity
  const adjustQuantity = useCallback(
    (itemId: string, delta: number) => {
      const updatedItems = items.map((item) => {
        if (item.id === itemId) {
          const newQuantity = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQuantity };
        }
        return item;
      });
      onItemsChange(updatedItems);
    },
    [items, onItemsChange]
  );

  // Remove item from list
  const removeItem = useCallback(
    (itemId: string) => {
      const updatedItems = items.filter((item) => item.id !== itemId);
      onItemsChange(updatedItems);
    },
    [items, onItemsChange]
  );

  // Add single item to inventory
  const addToInventory = useCallback(async (item: ScannedItem) => {
    setAddingItems((prev) => new Set(prev).add(item.id));

    try {
      // Simulate API call - replace with actual inventory API
      await new Promise((resolve) => setTimeout(resolve, 800));

      // TODO: Call actual inventory API
      // await fetch('/api/inventory', {
      //   method: 'POST',
      //   body: JSON.stringify({ name: item.name, quantity: item.quantity }),
      // });

      setAddedItems((prev) => new Set(prev).add(item.id));
    } catch (error) {
      console.error('Failed to add item to inventory:', error);
    } finally {
      setAddingItems((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  }, []);

  // Add all items to inventory
  const addAllToInventory = useCallback(async () => {
    const itemsToAdd = items.filter((item) => !addedItems.has(item.id));
    if (itemsToAdd.length === 0) return;

    setIsAddingAll(true);

    try {
      // Simulate API call - replace with actual inventory API
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // TODO: Call actual inventory API for bulk add
      // await fetch('/api/inventory/bulk', {
      //   method: 'POST',
      //   body: JSON.stringify({ items: itemsToAdd.map(i => ({ name: i.name, quantity: i.quantity })) }),
      // });

      const newAddedItems = new Set(addedItems);
      itemsToAdd.forEach((item) => newAddedItems.add(item.id));
      setAddedItems(newAddedItems);
    } catch (error) {
      console.error('Failed to add items to inventory:', error);
    } finally {
      setIsAddingAll(false);
    }
  }, [items, addedItems]);

  // Get confidence color
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 dark:text-green-400';
    if (confidence >= 0.6) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-orange-600 dark:text-orange-400';
  };

  const getConfidenceBg = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-100 dark:bg-green-900/30';
    if (confidence >= 0.6) return 'bg-yellow-100 dark:bg-yellow-900/30';
    return 'bg-orange-100 dark:bg-orange-900/30';
  };

  const pendingItemsCount = items.filter((item) => !addedItems.has(item.id)).length;
  const allItemsAdded = pendingItemsCount === 0;

  return (
    <div className="w-full">
      {/* Header stats */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {items.length} Items Detected
          </h2>
          <p className="text-sm text-muted-foreground">
            {addedItems.size} of {items.length} added to inventory
          </p>
        </div>
      </div>

      {/* Items list */}
      <div className="space-y-3">
        {items.map((item) => {
          const isEditing = editing?.id === item.id;
          const isAdded = addedItems.has(item.id);
          const isAdding = addingItems.has(item.id);

          return (
            <div
              key={item.id}
              className={`
                relative rounded-xl border-2 p-4 transition-all
                ${isAdded
                  ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30'
                  : 'border-border bg-card'
                }
              `}
            >
              <div className="flex items-start gap-3">
                {/* Item icon */}
                <div
                  className={`
                    flex-shrink-0 p-2 rounded-lg
                    ${isAdded ? 'bg-green-100 dark:bg-green-900/50' : 'bg-muted'}
                  `}
                >
                  {isAdded ? (
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <Package className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>

                {/* Item details */}
                <div className="flex-1 min-w-0">
                  {/* Name */}
                  <div className="flex items-center gap-2 mb-1">
                    {isEditing && editing.field === 'name' ? (
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={handleEditKeyDown}
                        onBlur={saveEdit}
                        autoFocus
                        className="flex-1 px-2 py-1 text-lg font-medium rounded border border-primary bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    ) : (
                      <>
                        <h3 className="text-lg font-medium text-foreground truncate">
                          {item.name}
                        </h3>
                        {!isAdded && (
                          <button
                            onClick={() => startEditing(item.id, 'name', item.name)}
                            className="p-1 rounded hover:bg-accent transition-colors"
                            aria-label="Edit name"
                          >
                            <Edit2 className="h-4 w-4 text-muted-foreground" />
                          </button>
                        )}
                      </>
                    )}
                  </div>

                  {/* Confidence badge */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`
                        inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                        ${getConfidenceBg(item.confidence)} ${getConfidenceColor(item.confidence)}
                      `}
                    >
                      {Math.round(item.confidence * 100)}% confident
                    </span>
                    {item.category && (
                      <span className="text-xs text-muted-foreground">
                        {item.category}
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantity controls */}
                <div className="flex items-center gap-2">
                  {isEditing && editing.field === 'quantity' ? (
                    <input
                      type="number"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={handleEditKeyDown}
                      onBlur={saveEdit}
                      autoFocus
                      min={1}
                      className="w-16 px-2 py-1 text-center rounded border border-primary bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  ) : (
                    <>
                      {!isAdded && (
                        <button
                          onClick={() => adjustQuantity(item.id, -1)}
                          disabled={item.quantity <= 1}
                          className="p-1 rounded hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() =>
                          !isAdded && startEditing(item.id, 'quantity', item.quantity)
                        }
                        disabled={isAdded}
                        className={`
                          min-w-[40px] px-2 py-1 text-center font-medium rounded
                          ${isAdded
                            ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300'
                            : 'bg-muted hover:bg-accent cursor-pointer'
                          }
                        `}
                      >
                        {item.quantity}
                      </button>
                      {!isAdded && (
                        <button
                          onClick={() => adjustQuantity(item.id, 1)}
                          className="p-1 rounded hover:bg-accent transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>

                {/* Remove button */}
                {!isAdded && (
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    aria-label="Remove item"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>

              {/* Add to inventory button */}
              {!isAdded && (
                <div className="mt-3 pt-3 border-t border-border">
                  <button
                    onClick={() => addToInventory(item)}
                    disabled={isAdding}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-70"
                  >
                    {isAdding ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Add to Inventory
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Package className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            No items detected
          </h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            Try scanning a clearer image with better lighting, or make sure the items
            are clearly visible.
          </p>
        </div>
      )}

      {/* Bulk action footer */}
      {items.length > 0 && (
        <div className="sticky bottom-0 mt-6 pt-4 pb-2 bg-background border-t border-border">
          <button
            onClick={addAllToInventory}
            disabled={isAddingAll || allItemsAdded}
            className={`
              w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all
              ${allItemsAdded
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }
              disabled:opacity-70 disabled:cursor-not-allowed
            `}
          >
            {isAddingAll ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Adding All Items...
              </>
            ) : allItemsAdded ? (
              <>
                <Check className="h-5 w-5" />
                All Items Added to Inventory
              </>
            ) : (
              <>
                <Plus className="h-5 w-5" />
                Add All {pendingItemsCount} Items to Inventory
              </>
            )}
          </button>

          {!allItemsAdded && (
            <p className="text-center text-xs text-muted-foreground mt-2">
              Items will be added to your first aid kit inventory
            </p>
          )}
        </div>
      )}
    </div>
  );
}
