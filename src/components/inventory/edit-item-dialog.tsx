"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Package,
  Bandage,
  Droplet,
  Wind,
  Bone,
  Pill,
  Wrench,
  Shield,
  Flame,
  AlertTriangle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useInventory, type UpdateItemInput } from "@/hooks/use-inventory";
import type { InventoryItem, ItemCategory, ItemType } from "@/types";

const editItemSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  quantity: z.number().min(0, "Quantity must be 0 or more"),
  type: z.enum(["consumable", "critical", "reusable"]),
  category: z.enum([
    "wound_care",
    "bleeding_control",
    "breathing",
    "immobilization",
    "medications",
    "tools",
    "protection",
    "burn_care",
    "other",
  ]),
  alert_threshold: z.number().min(0, "Threshold must be 0 or more"),
  replace_after_use: z.boolean(),
  expiration_date: z.string().optional(),
  notes: z.string().optional(),
});

type EditItemFormData = z.infer<typeof editItemSchema>;

interface EditItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: InventoryItem | null;
  onSuccess?: () => void;
}

const categoryOptions: { value: ItemCategory; label: string; icon: React.ElementType }[] = [
  { value: "wound_care", label: "Wound Care", icon: Bandage },
  { value: "bleeding_control", label: "Bleeding Control", icon: Droplet },
  { value: "breathing", label: "Breathing", icon: Wind },
  { value: "immobilization", label: "Immobilization", icon: Bone },
  { value: "medications", label: "Medications", icon: Pill },
  { value: "tools", label: "Tools", icon: Wrench },
  { value: "protection", label: "Protection", icon: Shield },
  { value: "burn_care", label: "Burn Care", icon: Flame },
  { value: "other", label: "Other", icon: Package },
];

const typeOptions: { value: ItemType; label: string; description: string }[] = [
  {
    value: "consumable",
    label: "Consumable",
    description: "Single-use items like bandages",
  },
  {
    value: "critical",
    label: "Critical",
    description: "Life-saving items like tourniquets",
  },
  {
    value: "reusable",
    label: "Reusable",
    description: "Items like scissors or tweezers",
  },
];

export function EditItemDialog({
  open,
  onOpenChange,
  item,
  onSuccess,
}: EditItemDialogProps) {
  const { editItem, isLoading } = useInventory();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<EditItemFormData>({
    resolver: zodResolver(editItemSchema),
  });

  // Reset form when item changes
  useEffect(() => {
    if (item) {
      reset({
        name: item.name,
        quantity: item.quantity,
        type: item.type,
        category: item.category,
        alert_threshold: item.alert_threshold,
        replace_after_use: item.replace_after_use,
        expiration_date: item.expiration_date
          ? item.expiration_date.split("T")[0]
          : "",
        notes: item.notes || "",
      });
    }
  }, [item, reset]);

  const selectedType = watch("type");
  const replaceAfterUse = watch("replace_after_use");

  const onSubmit = async (data: EditItemFormData) => {
    if (!item) return;

    setIsSubmitting(true);
    try {
      const input: UpdateItemInput = {
        name: data.name,
        quantity: data.quantity,
        type: data.type,
        category: data.category,
        alert_threshold: data.alert_threshold,
        replace_after_use: data.replace_after_use,
        expiration_date: data.expiration_date || null,
        notes: data.notes || null,
      };

      const success = await editItem(item.id, input);

      if (success) {
        onOpenChange(false);
        onSuccess?.();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Item</DialogTitle>
          <DialogDescription>
            Update the details of {item.name}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="edit-name">
              Item Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="edit-name"
              placeholder="e.g., Adhesive Bandages (1 inch)"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Quantity and Alert Threshold */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-quantity">
                Quantity <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-quantity"
                type="number"
                min={0}
                {...register("quantity", { valueAsNumber: true })}
              />
              {errors.quantity && (
                <p className="text-sm text-destructive">
                  {errors.quantity.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-alert_threshold">Alert When Below</Label>
              <Input
                id="edit-alert_threshold"
                type="number"
                min={0}
                {...register("alert_threshold", { valueAsNumber: true })}
              />
              {errors.alert_threshold && (
                <p className="text-sm text-destructive">
                  {errors.alert_threshold.message}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>
              Category <span className="text-destructive">*</span>
            </Label>
            <Select
              value={watch("category")}
              onValueChange={(value: ItemCategory) =>
                setValue("category", value, { shouldDirty: true })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      <option.icon className="h-4 w-4" />
                      <span>{option.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Item Type */}
          <div className="space-y-2">
            <Label>
              Item Type <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedType}
              onValueChange={(value: ItemType) =>
                setValue("type", value, { shouldDirty: true })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select item type" />
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex flex-col">
                      <span>{option.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Expiration Date */}
          <div className="space-y-2">
            <Label htmlFor="edit-expiration_date">Expiration Date</Label>
            <Input
              id="edit-expiration_date"
              type="date"
              {...register("expiration_date")}
            />
            <p className="text-xs text-muted-foreground">
              Leave empty if the item does not expire
            </p>
          </div>

          {/* Critical Item Toggle */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <Label htmlFor="edit-replace_after_use" className="font-medium">
                  Critical Single-Use Item
                </Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Alert immediately when used (e.g., tourniquet, EpiPen)
              </p>
            </div>
            <Switch
              id="edit-replace_after_use"
              checked={replaceAfterUse}
              onCheckedChange={(checked) =>
                setValue("replace_after_use", checked, { shouldDirty: true })
              }
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="edit-notes">Notes (Optional)</Label>
            <Input
              id="edit-notes"
              placeholder="Additional information about this item"
              {...register("notes")}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isLoading || !isDirty}
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
