"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Package,
  AlertTriangle,
  Clock,
  ShoppingCart,
  Bandage,
  Droplet,
  Wind,
  Bone,
  Pill,
  Wrench,
  Shield,
  Flame,
  LayoutGrid,
  Bell,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InventoryList } from "@/components/inventory/inventory-list";
import { AddItemDialog } from "@/components/inventory/add-item-dialog";
import { EditItemDialog } from "@/components/inventory/edit-item-dialog";
import { AlertsPanel } from "@/components/inventory/alerts-panel";
import { ShoppingList } from "@/components/inventory/shopping-list";
import { useInventory } from "@/hooks/use-inventory";
import { cn } from "@/lib/utils";
import type { InventoryItem, ItemCategory } from "@/types";

const categoryConfig: {
  value: ItemCategory | "all";
  label: string;
  icon: React.ElementType;
}[] = [
  { value: "all", label: "All", icon: LayoutGrid },
  { value: "wound_care", label: "Wound", icon: Bandage },
  { value: "bleeding_control", label: "Bleeding", icon: Droplet },
  { value: "breathing", label: "Breathing", icon: Wind },
  { value: "immobilization", label: "Splints", icon: Bone },
  { value: "medications", label: "Meds", icon: Pill },
  { value: "tools", label: "Tools", icon: Wrench },
  { value: "protection", label: "PPE", icon: Shield },
  { value: "burn_care", label: "Burns", icon: Flame },
  { value: "other", label: "Other", icon: Package },
];

export default function KitPage() {
  const {
    items,
    alerts,
    isLoading,
    error,
    fetchItems,
    deleteItem,
    getSummary,
  } = useInventory();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory | "all">(
    "all"
  );
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [activeTab, setActiveTab] = useState("inventory");
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const summary = getSummary();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchItems();
    setIsRefreshing(false);
  };

  const handleEdit = useCallback((item: InventoryItem) => {
    setSelectedItem(item);
    setShowEditDialog(true);
  }, []);

  const handleDeleteClick = useCallback((item: InventoryItem) => {
    setSelectedItem(item);
    setShowDeleteDialog(true);
  }, []);

  const handleDeleteConfirm = async () => {
    if (selectedItem) {
      await deleteItem(selectedItem.id);
      setShowDeleteDialog(false);
      setSelectedItem(null);
    }
  };

  const handleNavigateToItem = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (item) {
      setSelectedCategory(item.category);
      setSearchQuery(item.name);
      setActiveTab("inventory");
    }
  };

  const unresolvedAlertsCount = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Package className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold">My First Aid Kit</h1>
            <p className="text-muted-foreground text-sm">
              Manage your inventory
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw
              className={cn("h-4 w-4 mr-2", isRefreshing && "animate-spin")}
            />
            Refresh
          </Button>
          <Button onClick={() => setShowAddDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>
      </div>

      {/* Summary Cards - Compact Swiss style */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--info))]/10">
                <Package className="h-4 w-4 text-[hsl(var(--info))]" />
              </div>
              <div>
                <p className="font-display text-xl font-bold tabular-nums">{summary.totalItems}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Items</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            unresolvedAlertsCount > 0 &&
              "border-[hsl(var(--critical))]/30 bg-[hsl(var(--critical-light))]"
          )}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg",
                  unresolvedAlertsCount > 0
                    ? "bg-[hsl(var(--critical))]/15"
                    : "bg-muted"
                )}
              >
                <AlertTriangle
                  className={cn(
                    "h-4 w-4",
                    unresolvedAlertsCount > 0
                      ? "text-[hsl(var(--critical))]"
                      : "text-muted-foreground"
                  )}
                />
              </div>
              <div>
                <p className="font-display text-xl font-bold tabular-nums">{unresolvedAlertsCount}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Alerts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            summary.expiringSoonCount > 0 &&
              "border-[hsl(var(--warning))]/30 bg-[hsl(var(--warning-light))]"
          )}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg",
                  summary.expiringSoonCount > 0
                    ? "bg-[hsl(var(--warning))]/15"
                    : "bg-muted"
                )}
              >
                <Clock
                  className={cn(
                    "h-4 w-4",
                    summary.expiringSoonCount > 0
                      ? "text-[hsl(var(--warning-foreground))]"
                      : "text-muted-foreground"
                  )}
                />
              </div>
              <div>
                <p className="font-display text-xl font-bold tabular-nums">{summary.expiringSoonCount}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Expiring</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--safe))]/10">
                <ShoppingCart className="h-4 w-4 text-[hsl(var(--safe))]" />
              </div>
              <div>
                <p className="font-display text-xl font-bold tabular-nums">
                  {summary.lowStockCount + summary.outOfStockCount}
                </p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Restock</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 sm:w-auto sm:inline-flex">
          <TabsTrigger value="inventory" className="gap-2">
            <Package className="h-4 w-4" />
            <span className="hidden sm:inline">Inventory</span>
          </TabsTrigger>
          <TabsTrigger value="alerts" className="gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Alerts</span>
            {unresolvedAlertsCount > 0 && (
              <Badge variant="destructive" className="ml-1 h-5 min-w-[20px] px-1.5">
                {unresolvedAlertsCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="shopping" className="gap-2">
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Shopping</span>
          </TabsTrigger>
        </TabsList>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Category Filter - Horizontal scroll */}
          <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="flex gap-2 min-w-max">
              {categoryConfig.map((category) => {
                const Icon = category.icon;
                const isActive = selectedCategory === category.value;
                const itemCount =
                  category.value === "all"
                    ? items.length
                    : items.filter((i) => i.category === category.value).length;

                return (
                  <Button
                    key={category.value}
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category.value)}
                    className={cn(
                      "gap-1.5 h-8",
                      !isActive && "bg-background"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="text-xs">{category.label}</span>
                    <span className={cn(
                      "text-[10px] tabular-nums px-1.5 py-0.5 rounded",
                      isActive ? "bg-primary-foreground/20" : "bg-muted"
                    )}>
                      {itemCount}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          )}

          {/* Error */}
          {error && (
            <Card className="border-destructive/50 bg-destructive/5">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Inventory List */}
          {!isLoading && !error && (
            <InventoryList
              items={items}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
            />
          )}
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts">
          <AlertsPanel onNavigateToItem={handleNavigateToItem} />
        </TabsContent>

        {/* Shopping List Tab */}
        <TabsContent value="shopping">
          <ShoppingList />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <AddItemDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onSuccess={() => fetchItems()}
      />

      <EditItemDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        item={selectedItem}
        onSuccess={() => fetchItems()}
      />

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Delete Item</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &ldquo;{selectedItem?.name}&rdquo;? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
