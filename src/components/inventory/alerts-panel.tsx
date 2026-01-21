"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import {
  AlertTriangle,
  XCircle,
  AlertOctagon,
  Clock,
  Check,
  X,
  Bell,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useInventory } from "@/hooks/use-inventory";
import { cn } from "@/lib/utils";
import type { InventoryAlert } from "@/types";

interface AlertsPanelProps {
  onNavigateToItem?: (itemId: string) => void;
}

const priorityConfig: Record<
  InventoryAlert["priority"],
  {
    label: string;
    icon: React.ElementType;
    className: string;
    badgeVariant: "destructive" | "warning" | "secondary" | "default";
  }
> = {
  URGENT: {
    label: "Urgent",
    icon: AlertOctagon,
    className: "text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30",
    badgeVariant: "destructive",
  },
  OUT: {
    label: "Out of Stock",
    icon: XCircle,
    className:
      "text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30",
    badgeVariant: "warning",
  },
  LOW: {
    label: "Low Stock",
    icon: AlertTriangle,
    className:
      "text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30",
    badgeVariant: "secondary",
  },
  EXPIRED: {
    label: "Expired",
    icon: Clock,
    className: "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/30",
    badgeVariant: "default",
  },
};

const priorityOrder: InventoryAlert["priority"][] = [
  "URGENT",
  "OUT",
  "EXPIRED",
  "LOW",
];

export function AlertsPanel({ onNavigateToItem }: AlertsPanelProps) {
  const { alerts, resolveAlert, clearResolvedAlerts } = useInventory();

  // Filter unresolved alerts and group by priority
  const groupedAlerts = useMemo(() => {
    const unresolvedAlerts = alerts.filter((alert) => !alert.resolved);

    const groups: Record<InventoryAlert["priority"], InventoryAlert[]> = {
      URGENT: [],
      OUT: [],
      EXPIRED: [],
      LOW: [],
    };

    unresolvedAlerts.forEach((alert) => {
      groups[alert.priority].push(alert);
    });

    return groups;
  }, [alerts]);

  const totalUnresolved = useMemo(() => {
    return alerts.filter((a) => !a.resolved).length;
  }, [alerts]);

  const totalResolved = useMemo(() => {
    return alerts.filter((a) => a.resolved).length;
  }, [alerts]);

  if (totalUnresolved === 0 && totalResolved === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
              <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold text-lg mb-1">All Clear!</h3>
            <p className="text-sm text-muted-foreground">
              No inventory alerts at this time.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Alerts
          {totalUnresolved > 0 && (
            <Badge variant="destructive" className="ml-2">
              {totalUnresolved}
            </Badge>
          )}
        </CardTitle>
        {totalResolved > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearResolvedAlerts}
            className="text-muted-foreground"
          >
            Clear resolved ({totalResolved})
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-6">
            {priorityOrder.map((priority) => {
              const alertsForPriority = groupedAlerts[priority];
              if (alertsForPriority.length === 0) return null;

              const config = priorityConfig[priority];
              const Icon = config.icon;

              return (
                <div key={priority} className="space-y-2">
                  {/* Priority header */}
                  <div className="flex items-center gap-2">
                    <Icon className={cn("h-4 w-4", config.className)} />
                    <span className="text-sm font-medium">{config.label}</span>
                    <Badge variant={config.badgeVariant} className="text-xs">
                      {alertsForPriority.length}
                    </Badge>
                  </div>

                  {/* Alerts list */}
                  <div className="space-y-2 pl-6">
                    {alertsForPriority.map((alert) => (
                      <AlertItem
                        key={alert.id}
                        alert={alert}
                        onResolve={resolveAlert}
                        onNavigate={onNavigateToItem}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface AlertItemProps {
  alert: InventoryAlert;
  onResolve: (id: string) => void;
  onNavigate?: (itemId: string) => void;
}

function AlertItem({ alert, onResolve, onNavigate }: AlertItemProps) {
  const config = priorityConfig[alert.priority];

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 p-3 rounded-lg border",
        config.className
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-sm truncate">{alert.item_name}</span>
        </div>
        <p className="text-sm text-muted-foreground">{alert.message}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {format(new Date(alert.created_at), "MMM d, h:mm a")}
        </p>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        {onNavigate && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onNavigate(alert.item_id)}
            title="Go to item"
          >
            <ExternalLink className="h-4 w-4" />
            <span className="sr-only">Go to item</span>
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onResolve(alert.id)}
          title="Dismiss alert"
        >
          <Check className="h-4 w-4" />
          <span className="sr-only">Dismiss</span>
        </Button>
      </div>
    </div>
  );
}
