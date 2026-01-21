"use client";

import { useState, useMemo } from "react";
import {
  Package,
  Search,
  Grid,
  List,
  SortAsc,
  SortDesc,
  AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ItemCard } from "./item-card";
import { useInventory } from "@/hooks/use-inventory";
import { cn } from "@/lib/utils";
import type { InventoryItem, ItemCategory } from "@/types";

interface InventoryListProps {
  items: InventoryItem[];
  searchQuery: string;
  selectedCategory: ItemCategory | "all";
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
}

type SortField = "name" | "quantity" | "expiration" | "category";
type SortDirection = "asc" | "desc";
type ViewMode = "grid" | "list";

export function InventoryList({
  items,
  searchQuery,
  selectedCategory,
  onEdit,
  onDelete,
}: InventoryListProps) {
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const { getExpirationStatus, getStockStatus, consumeItem, restockItem } =
    useInventory();

  // Filter and sort items
  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.notes?.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (selectedCategory !== "all") {
      result = result.filter((item) => item.category === selectedCategory);
    }

    // Sort items
    result.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "quantity":
          comparison = a.quantity - b.quantity;
          break;
        case "expiration":
          const aDate = a.expiration_date
            ? new Date(a.expiration_date).getTime()
            : Infinity;
          const bDate = b.expiration_date
            ? new Date(b.expiration_date).getTime()
            : Infinity;
          comparison = aDate - bDate;
          break;
        case "category":
          comparison = a.category.localeCompare(b.category);
          break;
        default:
          comparison = 0;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [items, searchQuery, selectedCategory, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleQuantityChange = async (item: InventoryItem, delta: number) => {
    if (delta > 0) {
      await restockItem(item.id, delta);
    } else {
      await consumeItem(item.id, Math.abs(delta));
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Package className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No items in your kit</h3>
        <p className="text-muted-foreground text-sm max-w-md">
          Start building your first aid kit by adding items. Click the "Add
          Item" button to get started.
        </p>
      </div>
    );
  }

  if (filteredAndSortedItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Search className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No items found</h3>
        <p className="text-muted-foreground text-sm max-w-md">
          {searchQuery
            ? `No items match "${searchQuery}". Try a different search term.`
            : "No items in this category. Select a different category or add items."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sort and view controls */}
      <div className="flex items-center justify-between gap-4">
        {/* Sort controls */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <div className="flex items-center gap-1">
            {(["name", "quantity", "expiration", "category"] as SortField[]).map(
              (field) => (
                <Button
                  key={field}
                  variant={sortField === field ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => handleSort(field)}
                  className="h-8 capitalize"
                >
                  {field}
                  {sortField === field &&
                    (sortDirection === "asc" ? (
                      <SortAsc className="h-3 w-3 ml-1" />
                    ) : (
                      <SortDesc className="h-3 w-3 ml-1" />
                    ))}
                </Button>
              )
            )}
          </div>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-1 border rounded-lg p-1">
          <Button
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode("grid")}
          >
            <Grid className="h-4 w-4" />
            <span className="sr-only">Grid view</span>
          </Button>
          <Button
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
            <span className="sr-only">List view</span>
          </Button>
        </div>
      </div>

      {/* Items count */}
      <p className="text-sm text-muted-foreground">
        Showing {filteredAndSortedItems.length} of {items.length} items
      </p>

      {/* Items grid/list */}
      <div
        className={cn(
          viewMode === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            : "flex flex-col gap-3"
        )}
      >
        {filteredAndSortedItems.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            onEdit={onEdit}
            onDelete={onDelete}
            onQuantityChange={handleQuantityChange}
            expirationStatus={getExpirationStatus(item.expiration_date)}
            stockStatus={getStockStatus(item)}
          />
        ))}
      </div>
    </div>
  );
}
