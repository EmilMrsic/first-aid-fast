"use client";

import { useMemo, useState } from "react";
import {
  ShoppingCart,
  Download,
  Share2,
  Copy,
  Check,
  ExternalLink,
  DollarSign,
  Package,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useInventory } from "@/hooks/use-inventory";
import { cn } from "@/lib/utils";
import type { InventoryItem, ItemCategory } from "@/types";

interface ShoppingListProps {
  className?: string;
}

// Estimated prices per category (average USD)
const estimatedPrices: Record<ItemCategory, number> = {
  wound_care: 8,
  bleeding_control: 15,
  breathing: 12,
  immobilization: 20,
  medications: 10,
  tools: 15,
  protection: 5,
  burn_care: 12,
  other: 10,
};

interface ShoppingItem {
  item: InventoryItem;
  neededQuantity: number;
  estimatedPrice: number;
  priority: "critical" | "low" | "restock";
}

const categoryLabels: Record<ItemCategory, string> = {
  wound_care: "Wound Care",
  bleeding_control: "Bleeding Control",
  breathing: "Breathing",
  immobilization: "Immobilization",
  medications: "Medications",
  tools: "Tools",
  protection: "Protection",
  burn_care: "Burn Care",
  other: "Other",
};

export function ShoppingList({ className }: ShoppingListProps) {
  const { items, getRestockItems, getExpiredItems, getStockStatus } =
    useInventory();
  const [copied, setCopied] = useState(false);

  // Generate shopping list from inventory
  const shoppingItems = useMemo(() => {
    const result: ShoppingItem[] = [];

    items.forEach((item) => {
      const status = getStockStatus(item);

      if (status === "out" || status === "low" || status === "expired") {
        // Calculate how many items to restock
        const neededQuantity =
          status === "out"
            ? item.alert_threshold + 1 // At least threshold + 1
            : item.alert_threshold - item.quantity + 1; // Bring above threshold

        const priority =
          item.type === "critical"
            ? "critical"
            : status === "out"
            ? "low"
            : "restock";

        result.push({
          item,
          neededQuantity: Math.max(1, neededQuantity),
          estimatedPrice: estimatedPrices[item.category] * neededQuantity,
          priority,
        });
      }
    });

    // Sort by priority: critical > out of stock > low stock
    return result.sort((a, b) => {
      const priorityOrder = { critical: 0, low: 1, restock: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, [items, getStockStatus]);

  // Calculate totals
  const totals = useMemo(() => {
    const itemCount = shoppingItems.length;
    const totalQuantity = shoppingItems.reduce(
      (sum, item) => sum + item.neededQuantity,
      0
    );
    const estimatedTotal = shoppingItems.reduce(
      (sum, item) => sum + item.estimatedPrice,
      0
    );
    const criticalCount = shoppingItems.filter(
      (item) => item.priority === "critical"
    ).length;

    return { itemCount, totalQuantity, estimatedTotal, criticalCount };
  }, [shoppingItems]);

  // Generate shareable text
  const generateShareText = () => {
    let text = "First Aid Kit Shopping List\n";
    text += "========================\n\n";

    if (shoppingItems.length === 0) {
      text += "No items needed!\n";
      return text;
    }

    // Group by category
    const byCategory = shoppingItems.reduce((acc, item) => {
      const category = item.item.category;
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    }, {} as Record<ItemCategory, ShoppingItem[]>);

    Object.entries(byCategory).forEach(([category, items]) => {
      text += `${categoryLabels[category as ItemCategory]}:\n`;
      items.forEach((item) => {
        const marker = item.priority === "critical" ? "[!] " : "[ ] ";
        text += `${marker}${item.item.name} x${item.neededQuantity} (~$${item.estimatedPrice})\n`;
      });
      text += "\n";
    });

    text += `------------------------\n`;
    text += `Total Items: ${totals.itemCount}\n`;
    text += `Estimated Cost: $${totals.estimatedTotal.toFixed(2)}\n`;

    return text;
  };

  // Copy to clipboard
  const handleCopy = async () => {
    const text = generateShareText();
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Export as file
  const handleExport = () => {
    const text = generateShareText();
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `first-aid-shopping-list-${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Share via Web Share API
  const handleShare = async () => {
    const text = generateShareText();

    if (navigator.share) {
      try {
        await navigator.share({
          title: "First Aid Kit Shopping List",
          text: text,
        });
      } catch (err) {
        // User cancelled or share failed, fall back to copy
        handleCopy();
      }
    } else {
      // Fall back to copy
      handleCopy();
    }
  };

  if (shoppingItems.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Shopping List
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
              <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Fully Stocked!</h3>
            <p className="text-sm text-muted-foreground">
              Your first aid kit is complete. No items need restocking.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Shopping List
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {totals.itemCount} items need restocking
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? (
              <Check className="h-4 w-4 mr-1" />
            ) : (
              <Copy className="h-4 w-4 mr-1" />
            )}
            {copied ? "Copied!" : "Copy"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-1" />
            Share
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="rounded-lg bg-muted p-3 text-center">
            <div className="text-2xl font-bold">{totals.itemCount}</div>
            <div className="text-xs text-muted-foreground">Items</div>
          </div>
          <div className="rounded-lg bg-muted p-3 text-center">
            <div className="text-2xl font-bold">{totals.totalQuantity}</div>
            <div className="text-xs text-muted-foreground">Total Qty</div>
          </div>
          <div className="rounded-lg bg-muted p-3 text-center">
            <div className="text-2xl font-bold flex items-center justify-center">
              <DollarSign className="h-5 w-5" />
              {totals.estimatedTotal.toFixed(0)}
            </div>
            <div className="text-xs text-muted-foreground">Est. Cost</div>
          </div>
        </div>

        {/* Critical items warning */}
        {totals.criticalCount > 0 && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 mb-4">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span className="text-sm">
              {totals.criticalCount} critical{" "}
              {totals.criticalCount === 1 ? "item needs" : "items need"}{" "}
              immediate replacement
            </span>
          </div>
        )}

        {/* Shopping items list */}
        <ScrollArea className="h-[300px]">
          <div className="space-y-2">
            {shoppingItems.map((shoppingItem) => (
              <ShoppingListItem
                key={shoppingItem.item.id}
                shoppingItem={shoppingItem}
              />
            ))}
          </div>
        </ScrollArea>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground mt-4 text-center">
          Prices are estimates and may vary by retailer and location.
        </p>
      </CardContent>
    </Card>
  );
}

interface ShoppingListItemProps {
  shoppingItem: ShoppingItem;
}

function ShoppingListItem({ shoppingItem }: ShoppingListItemProps) {
  const { item, neededQuantity, estimatedPrice, priority } = shoppingItem;

  return (
    <div
      className={cn(
        "flex items-center justify-between p-3 rounded-lg border",
        priority === "critical" &&
          "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800",
        priority === "low" &&
          "bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800",
        priority === "restock" &&
          "bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800"
      )}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="flex-shrink-0">
          <Package className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate">{item.name}</span>
            {priority === "critical" && (
              <Badge variant="destructive" className="text-xs">
                Critical
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {categoryLabels[item.category]} - Current: {item.quantity}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 flex-shrink-0">
        <div className="text-right">
          <div className="font-medium">x{neededQuantity}</div>
          <div className="text-xs text-muted-foreground">
            ~${estimatedPrice.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
