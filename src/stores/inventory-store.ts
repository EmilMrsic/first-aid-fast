import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { InventoryItem, InventoryAlert, ItemCategory, ItemType } from '@/types';

interface InventoryState {
  items: InventoryItem[];
  alerts: InventoryAlert[];
  isLoading: boolean;

  // Actions
  setItems: (items: InventoryItem[]) => void;
  addItem: (item: InventoryItem) => void;
  updateItem: (id: string, updates: Partial<InventoryItem>) => void;
  removeItem: (id: string) => void;

  // Usage tracking
  useItem: (id: string, quantity: number) => void;
  undoUsage: (id: string, quantity: number) => void;

  // Alerts
  addAlert: (alert: InventoryAlert) => void;
  resolveAlert: (id: string) => void;
  clearResolvedAlerts: () => void;

  // Helpers
  getItemsByCategory: (category: ItemCategory) => InventoryItem[];
  getCriticalItems: () => InventoryItem[];
  getLowStockItems: () => InventoryItem[];
  getExpiredItems: () => InventoryItem[];
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      items: [],
      alerts: [],
      isLoading: false,

      setItems: (items) => set({ items }),

      addItem: (item) => set((state) => ({
        items: [...state.items, item]
      })),

      updateItem: (id, updates) => set((state) => ({
        items: state.items.map((item) =>
          item.id === id ? { ...item, ...updates, updated_at: new Date().toISOString() } : item
        ),
      })),

      removeItem: (id) => set((state) => ({
        items: state.items.filter((item) => item.id !== id),
      })),

      useItem: (id, quantity) => {
        const state = get();
        const item = state.items.find((i) => i.id === id);

        if (!item) return;

        const newQuantity = Math.max(0, item.quantity - quantity);

        // Update quantity
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, quantity: newQuantity, updated_at: new Date().toISOString() } : i
          ),
        }));

        // Create alerts based on item type
        if (item.replace_after_use) {
          // Critical item - immediate alert
          const alert: InventoryAlert = {
            id: `alert-${Date.now()}`,
            item_id: id,
            item_name: item.name,
            priority: 'URGENT',
            message: `Replace ${item.name} — critical single-use item deployed`,
            created_at: new Date().toISOString(),
            resolved: false,
          };
          set((state) => ({ alerts: [...state.alerts, alert] }));
        } else if (newQuantity === 0) {
          // Out of stock
          const alert: InventoryAlert = {
            id: `alert-${Date.now()}`,
            item_id: id,
            item_name: item.name,
            priority: 'OUT',
            message: `${item.name} is out of stock`,
            created_at: new Date().toISOString(),
            resolved: false,
          };
          set((state) => ({ alerts: [...state.alerts, alert] }));
        } else if (newQuantity <= item.alert_threshold) {
          // Low stock - only alert if not already alerted
          const existingAlert = state.alerts.find(
            (a) => a.item_id === id && a.priority === 'LOW' && !a.resolved
          );
          if (!existingAlert) {
            const alert: InventoryAlert = {
              id: `alert-${Date.now()}`,
              item_id: id,
              item_name: item.name,
              priority: 'LOW',
              message: `${item.name}: ${newQuantity} remaining`,
              created_at: new Date().toISOString(),
              resolved: false,
            };
            set((state) => ({ alerts: [...state.alerts, alert] }));
          }
        }
      },

      undoUsage: (id, quantity) => set((state) => ({
        items: state.items.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + quantity } : item
        ),
      })),

      addAlert: (alert) => set((state) => ({
        alerts: [...state.alerts, alert]
      })),

      resolveAlert: (id) => set((state) => ({
        alerts: state.alerts.map((alert) =>
          alert.id === id ? { ...alert, resolved: true } : alert
        ),
      })),

      clearResolvedAlerts: () => set((state) => ({
        alerts: state.alerts.filter((alert) => !alert.resolved),
      })),

      getItemsByCategory: (category) => {
        return get().items.filter((item) => item.category === category);
      },

      getCriticalItems: () => {
        return get().items.filter((item) => item.type === 'critical');
      },

      getLowStockItems: () => {
        return get().items.filter((item) => item.quantity <= item.alert_threshold);
      },

      getExpiredItems: () => {
        const now = new Date();
        return get().items.filter((item) => {
          if (!item.expiration_date) return false;
          return new Date(item.expiration_date) < now;
        });
      },
    }),
    {
      name: 'first-aid-inventory',
      partialize: (state) => ({ items: state.items, alerts: state.alerts }),
    }
  )
);
