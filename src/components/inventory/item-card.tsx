"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  Package,
  AlertTriangle,
  Clock,
  Minus,
  Plus,
  Edit,
  Trash2,
  Bandage,
  Droplet,
  Wind,
  Bone,
  Pill,
  Wrench,
  Shield,
  Flame,
  MoreHorizontal,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { InventoryItem, ItemCategory, ExpirationStatus } from "@/types";

interface ItemCardProps {
  item: InventoryItem;
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
  onQuantityChange: (item: InventoryItem, delta: number) => void;
  expirationStatus: ExpirationStatus;
  stockStatus: "good" | "low" | "out" | "expired";
}

const categoryIcons: Record<ItemCategory, React.ElementType> = {
  wound_care: Bandage,
  bleeding_control: Droplet,
  breathing: Wind,
  immobilization: Bone,
  medications: Pill,
  tools: Wrench,
  protection: Shield,
  burn_care: Flame,
  other: Package,
};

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

const typeLabels: Record<string, string> = {
  consumable: "Consumable",
  critical: "Critical",
  reusable: "Reusable",
};

const statusColors = {
  good: "bg-green-100 border-green-300 dark:bg-green-900/30 dark:border-green-700",
  low: "bg-yellow-100 border-yellow-300 dark:bg-yellow-900/30 dark:border-yellow-700",
  out: "bg-red-100 border-red-300 dark:bg-red-900/30 dark:border-red-700",
  expired: "bg-orange-100 border-orange-300 dark:bg-orange-900/30 dark:border-orange-700",
};

const statusTextColors = {
  good: "text-green-700 dark:text-green-400",
  low: "text-yellow-700 dark:text-yellow-400",
  out: "text-red-700 dark:text-red-400",
  expired: "text-orange-700 dark:text-orange-400",
};

export function ItemCard({
  item,
  onEdit,
  onDelete,
  onQuantityChange,
  expirationStatus,
  stockStatus,
}: ItemCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const CategoryIcon = categoryIcons[item.category] || Package;

  const handleQuantityChange = async (delta: number) => {
    if (isUpdating) return;
    if (delta < 0 && item.quantity === 0) return;

    setIsUpdating(true);
    try {
      await onQuantityChange(item, delta);
    } finally {
      setIsUpdating(false);
    }
  };

  const formatExpirationDate = () => {
    if (!item.expiration_date) return "No expiration";

    const date = new Date(item.expiration_date);
    const now = new Date();
    const daysUntil = Math.ceil(
      (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntil < 0) {
      return `Expired ${Math.abs(daysUntil)} days ago`;
    } else if (daysUntil === 0) {
      return "Expires today";
    } else if (daysUntil === 1) {
      return "Expires tomorrow";
    } else if (daysUntil <= 7) {
      return `Expires in ${daysUntil} days`;
    } else if (daysUntil <= 30) {
      return `Expires in ${Math.ceil(daysUntil / 7)} weeks`;
    } else {
      return format(date, "MMM d, yyyy");
    }
  };

  const getExpirationBadgeVariant = () => {
    switch (expirationStatus) {
      case "expired":
        return "destructive";
      case "expires_this_month":
        return "warning";
      case "expiring_soon":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getTypeBadgeVariant = () => {
    switch (item.type) {
      case "critical":
        return "destructive";
      case "consumable":
        return "secondary";
      case "reusable":
        return "outline";
      default:
        return "outline";
    }
  };

  return (
    <Card
      className={cn(
        "relative transition-all hover:shadow-md",
        statusColors[stockStatus]
      )}
    >
      <CardContent className="p-4">
        {/* Header with icon, name, and actions */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Category Icon */}
            <div
              className={cn(
                "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center",
                stockStatus === "good"
                  ? "bg-green-200 dark:bg-green-800"
                  : stockStatus === "low"
                  ? "bg-yellow-200 dark:bg-yellow-800"
                  : stockStatus === "out"
                  ? "bg-red-200 dark:bg-red-800"
                  : "bg-orange-200 dark:bg-orange-800"
              )}
            >
              <CategoryIcon
                className={cn("h-5 w-5", statusTextColors[stockStatus])}
              />
            </div>

            {/* Item Image or fallback */}
            {item.image_url && (
              <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden bg-muted">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Name and category */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{item.name}</h3>
              <p className="text-xs text-muted-foreground">
                {categoryLabels[item.category]}
              </p>
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(item)}
            >
              <Edit className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(item)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete</span>
            </Button>
          </div>
        </div>

        {/* Badges row */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <Badge variant={getTypeBadgeVariant()} className="text-xs">
            {typeLabels[item.type]}
          </Badge>
          {item.replace_after_use && (
            <Badge variant="destructive" className="text-xs">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Replace After Use
            </Badge>
          )}
        </div>

        {/* Quantity controls */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => handleQuantityChange(-1)}
              disabled={isUpdating || item.quantity === 0}
            >
              <Minus className="h-4 w-4" />
              <span className="sr-only">Decrease quantity</span>
            </Button>

            <div className="flex flex-col items-center min-w-[60px]">
              <span
                className={cn(
                  "text-2xl font-bold tabular-nums",
                  statusTextColors[stockStatus]
                )}
              >
                {item.quantity}
              </span>
              <span className="text-xs text-muted-foreground">in stock</span>
            </div>

            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => handleQuantityChange(1)}
              disabled={isUpdating}
            >
              <Plus className="h-4 w-4" />
              <span className="sr-only">Increase quantity</span>
            </Button>
          </div>

          {/* Alert threshold indicator */}
          {item.quantity <= item.alert_threshold && item.quantity > 0 && (
            <div className="text-xs text-yellow-600 dark:text-yellow-400 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              Low (min: {item.alert_threshold})
            </div>
          )}
        </div>

        {/* Expiration info */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <Badge variant={getExpirationBadgeVariant()} className="text-xs">
              {formatExpirationDate()}
            </Badge>
          </div>

          {/* Last updated */}
          {item.updated_at && (
            <span className="text-xs text-muted-foreground">
              Updated {format(new Date(item.updated_at), "MMM d")}
            </span>
          )}
        </div>

        {/* Notes preview */}
        {item.notes && (
          <div className="mt-2 pt-2 border-t">
            <p className="text-xs text-muted-foreground line-clamp-2">
              {item.notes}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
