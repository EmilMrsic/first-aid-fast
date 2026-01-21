"use client";

import { useEffect, useCallback, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useInventoryStore } from "@/stores/inventory-store";
import type {
  InventoryItem,
  InventoryAlert,
  ItemCategory,
  ItemType,
} from "@/types";

export interface CreateItemInput {
  name: string;
  quantity: number;
  type: ItemType;
  category: ItemCategory;
  alert_threshold: number;
  replace_after_use: boolean;
  expiration_date: string | null;
  image_url?: string | null;
  notes?: string | null;
}

export interface UpdateItemInput {
  name?: string;
  quantity?: number;
  type?: ItemType;
  category?: ItemCategory;
  alert_threshold?: number;
  replace_after_use?: boolean;
  expiration_date?: string | null;
  image_url?: string | null;
  notes?: string | null;
}

export function useInventory() {
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    items,
    alerts,
    setItems,
    addItem,
    updateItem,
    removeItem,
    useItem,
    undoUsage,
    addAlert,
    resolveAlert,
    clearResolvedAlerts,
    getItemsByCategory,
    getCriticalItems,
    getLowStockItems,
    getExpiredItems,
  } = useInventoryStore();

  // Fetch items from Supabase
  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("User not authenticated");
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("inventory_items")
        .select("*")
        .eq("user_id", user.id)
        .order("name", { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      setItems(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch items");
    } finally {
      setIsLoading(false);
    }
  }, [supabase, setItems]);

  // Create a new item
  const createItem = useCallback(
    async (input: CreateItemInput): Promise<InventoryItem | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setError("User not authenticated");
          return null;
        }

        const newItem: Omit<InventoryItem, "id" | "created_at" | "updated_at"> =
          {
            user_id: user.id,
            ...input,
            image_url: input.image_url || null,
            notes: input.notes || null,
          };

        const { data, error: insertError } = await supabase
          .from("inventory_items")
          .insert(newItem)
          .select()
          .single();

        if (insertError) {
          throw insertError;
        }

        if (data) {
          addItem(data);
          return data;
        }

        return null;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create item");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [supabase, addItem]
  );

  // Update an existing item
  const editItem = useCallback(
    async (id: string, input: UpdateItemInput): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const { data, error: updateError } = await supabase
          .from("inventory_items")
          .update({
            ...input,
            updated_at: new Date().toISOString(),
          })
          .eq("id", id)
          .select()
          .single();

        if (updateError) {
          throw updateError;
        }

        if (data) {
          updateItem(id, data);
          return true;
        }

        return false;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update item");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [supabase, updateItem]
  );

  // Delete an item
  const deleteItem = useCallback(
    async (id: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const { error: deleteError } = await supabase
          .from("inventory_items")
          .delete()
          .eq("id", id);

        if (deleteError) {
          throw deleteError;
        }

        removeItem(id);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete item");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [supabase, removeItem]
  );

  // Use an item (decrement quantity)
  const consumeItem = useCallback(
    async (id: string, quantity: number = 1): Promise<boolean> => {
      const item = items.find((i) => i.id === id);
      if (!item) {
        setError("Item not found");
        return false;
      }

      const newQuantity = Math.max(0, item.quantity - quantity);

      // Optimistic update
      useItem(id, quantity);

      // Sync with Supabase
      const success = await editItem(id, { quantity: newQuantity });

      if (!success) {
        // Revert on failure
        undoUsage(id, quantity);
        return false;
      }

      return true;
    },
    [items, useItem, undoUsage, editItem]
  );

  // Increment item quantity
  const restockItem = useCallback(
    async (id: string, quantity: number = 1): Promise<boolean> => {
      const item = items.find((i) => i.id === id);
      if (!item) {
        setError("Item not found");
        return false;
      }

      const newQuantity = item.quantity + quantity;
      return editItem(id, { quantity: newQuantity });
    },
    [items, editItem]
  );

  // Get expiration status for an item
  const getExpirationStatus = useCallback(
    (
      expirationDate: string | null
    ): "fresh" | "expiring_soon" | "expires_this_month" | "expired" => {
      if (!expirationDate) return "fresh";

      const now = new Date();
      const expDate = new Date(expirationDate);
      const daysUntilExpiration = Math.ceil(
        (expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysUntilExpiration < 0) return "expired";
      if (daysUntilExpiration <= 7) return "expires_this_month";
      if (daysUntilExpiration <= 30) return "expiring_soon";
      return "fresh";
    },
    []
  );

  // Get stock status for an item
  const getStockStatus = useCallback(
    (
      item: InventoryItem
    ): "good" | "low" | "out" | "expired" => {
      // Check expiration first
      if (item.expiration_date) {
        const status = getExpirationStatus(item.expiration_date);
        if (status === "expired") return "expired";
      }

      // Check stock levels
      if (item.quantity === 0) return "out";
      if (item.quantity <= item.alert_threshold) return "low";
      return "good";
    },
    [getExpirationStatus]
  );

  // Get items that need restocking
  const getRestockItems = useCallback(() => {
    return items.filter((item) => {
      const status = getStockStatus(item);
      return status === "out" || status === "low";
    });
  }, [items, getStockStatus]);

  // Get items expiring soon
  const getExpiringSoonItems = useCallback(() => {
    return items.filter((item) => {
      if (!item.expiration_date) return false;
      const status = getExpirationStatus(item.expiration_date);
      return status === "expiring_soon" || status === "expires_this_month";
    });
  }, [items, getExpirationStatus]);

  // Calculate summary statistics
  const getSummary = useCallback(() => {
    const totalItems = items.length;
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const lowStockCount = getLowStockItems().length;
    const expiredCount = getExpiredItems().length;
    const expiringSoonCount = getExpiringSoonItems().length;
    const outOfStockCount = items.filter((i) => i.quantity === 0).length;
    const unresolvedAlerts = alerts.filter((a) => !a.resolved).length;

    return {
      totalItems,
      totalQuantity,
      lowStockCount,
      expiredCount,
      expiringSoonCount,
      outOfStockCount,
      unresolvedAlerts,
    };
  }, [items, alerts, getLowStockItems, getExpiredItems, getExpiringSoonItems]);

  // Set up real-time subscription
  useEffect(() => {
    const setupSubscription = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const channel = supabase
        .channel("inventory_changes")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "inventory_items",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            if (payload.eventType === "INSERT") {
              addItem(payload.new as InventoryItem);
            } else if (payload.eventType === "UPDATE") {
              updateItem(
                (payload.new as InventoryItem).id,
                payload.new as InventoryItem
              );
            } else if (payload.eventType === "DELETE") {
              removeItem((payload.old as InventoryItem).id);
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    };

    setupSubscription();
  }, [supabase, addItem, updateItem, removeItem]);

  return {
    // State
    items,
    alerts,
    isLoading,
    error,

    // CRUD operations
    fetchItems,
    createItem,
    editItem,
    deleteItem,

    // Usage operations
    consumeItem,
    restockItem,

    // Alert operations
    addAlert,
    resolveAlert,
    clearResolvedAlerts,

    // Query helpers
    getItemsByCategory,
    getCriticalItems,
    getLowStockItems,
    getExpiredItems,
    getRestockItems,
    getExpiringSoonItems,

    // Status helpers
    getExpirationStatus,
    getStockStatus,
    getSummary,
  };
}
