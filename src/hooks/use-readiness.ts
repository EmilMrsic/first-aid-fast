'use client';

import { useMemo } from 'react';
import { useInventoryStore } from '@/stores/inventory-store';
import type { ReadinessScore, ItemCategory } from '@/types';
import { getGradeFromScore } from '@/lib/utils';
import { criticalItems, defaultThresholds } from '@/data/first-aid-knowledge';

export function useReadiness(): ReadinessScore {
  const items = useInventoryStore((state) => state.items);

  return useMemo(() => {
    // Calculate stock level score (25 points max)
    const totalItems = items.length;
    const lowStockItems = items.filter((item) => item.quantity <= item.alert_threshold);
    const stockLevel = totalItems === 0 ? 15 : Math.max(0, 25 - (lowStockItems.length * 5));

    // Calculate critical items score (30 points max)
    const userCriticalItems = items.filter((item) => item.type === 'critical');
    const missingCritical = userCriticalItems.filter((item) => item.quantity === 0);
    const hasCriticalItems = criticalItems.some((criticalName) =>
      items.some((item) =>
        item.name.toLowerCase().includes(criticalName.toLowerCase()) && item.quantity > 0
      )
    );
    const criticalScore = userCriticalItems.length === 0
      ? (hasCriticalItems ? 20 : 15)
      : Math.max(0, 30 - (missingCritical.length * 15));

    // Calculate expiration score (25 points max)
    const now = new Date();
    const expiredItems = items.filter((item) => {
      if (!item.expiration_date) return false;
      return new Date(item.expiration_date) < now;
    });
    const expiringSoonItems = items.filter((item) => {
      if (!item.expiration_date) return false;
      const expDate = new Date(item.expiration_date);
      const daysUntil = (expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return daysUntil > 0 && daysUntil <= 30;
    });
    const expirationScore = Math.max(0, 25 - (expiredItems.length * 10) - (expiringSoonItems.length * 3));

    // Calculate completeness score (20 points max)
    const coveredCategories = new Set(
      items.filter((item) => item.quantity > 0).map((item) => item.category)
    );
    const completenessScore = Math.min(20, coveredCategories.size * 3);

    // Calculate overall score
    const overall = stockLevel + criticalScore + expirationScore + completenessScore;

    // Generate blockers
    const blockers: string[] = [];

    // Check for critical missing items
    missingCritical.forEach((item) => {
      blockers.push(`${item.name} is out of stock (critical item)`);
    });

    // Check for expired items
    expiredItems.forEach((item) => {
      blockers.push(`${item.name} has expired`);
    });

    // Check for out of stock items
    items
      .filter((item) => item.quantity === 0 && item.type !== 'critical')
      .slice(0, 3)
      .forEach((item) => {
        blockers.push(`${item.name} is out of stock`);
      });

    // Generate suggestions
    const suggestions: string[] = [];

    // Suggest expiring items
    expiringSoonItems.slice(0, 2).forEach((item) => {
      suggestions.push(`Replace ${item.name} — expires soon`);
    });

    // Suggest low stock items
    lowStockItems
      .filter((item) => item.quantity > 0)
      .slice(0, 2)
      .forEach((item) => {
        suggestions.push(`Restock ${item.name} (${item.quantity} remaining)`);
      });

    // Suggest missing categories
    const allCategories = Object.keys(defaultThresholds);
    const missingCategories = allCategories.filter((cat) => !coveredCategories.has(cat as ItemCategory));
    if (missingCategories.length > 0) {
      suggestions.push(`Add items for: ${missingCategories.slice(0, 2).join(', ')}`);
    }

    // Suggest critical items if missing
    const hasTourniquet = items.some((item) =>
      item.name.toLowerCase().includes('tourniquet') && item.quantity > 0
    );
    if (!hasTourniquet) {
      suggestions.push('Consider adding a tourniquet for severe bleeding');
    }

    return {
      overall,
      grade: getGradeFromScore(overall),
      breakdown: {
        stock_level: stockLevel,
        critical_items: criticalScore,
        expirations: expirationScore,
        completeness: completenessScore,
      },
      blockers: blockers.slice(0, 5),
      suggestions: suggestions.slice(0, 5),
    };
  }, [items]);
}
