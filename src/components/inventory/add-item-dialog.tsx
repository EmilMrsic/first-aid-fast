"use client";

import { useState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import {
  CalendarIcon,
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
  ImageIcon,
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
import { ImageCapture } from "@/components/ui/image-capture";
import { useInventory, type CreateItemInput } from "@/hooks/use-inventory";
import { useEnhanceImage } from "@/hooks/use-enhance-image";
import { useAuth } from "@/hooks/use-auth";
import { uploadKitImageFromDataUrl, getKitImageUrl } from "@/lib/supabase/storage";
import type { ItemCategory, ItemType } from "@/types";

const addItemSchema = z.object({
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

type AddItemFormData = z.infer<typeof addItemSchema>;

interface AddItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

export function AddItemDialog({
  open,
  onOpenChange,
  onSuccess,
}: AddItemDialogProps) {
  const { createItem, isLoading } = useInventory();
  const { user } = useAuth();
  const { enhanceImage, isProcessing, error: enhanceError, itemName, reset: resetEnhance } = useEnhanceImage();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [useOriginalImage, setUseOriginalImage] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AddItemFormData>({
    resolver: zodResolver(addItemSchema),
    defaultValues: {
      name: "",
      quantity: 1,
      type: "consumable",
      category: "other",
      alert_threshold: 2,
      replace_after_use: false,
      expiration_date: "",
      notes: "",
    },
  });

  const selectedType = watch("type");
  const replaceAfterUse = watch("replace_after_use");

  // Auto-populate item name when AI identifies the item
  useEffect(() => {
    if (itemName && !watch("name")) {
      // Capitalize the item name
      const capitalizedName = itemName
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
      setValue("name", capitalizedName);
    }
  }, [itemName, setValue, watch]);

  /**
   * Handle image capture - automatically process with AI
   */
  const handleImageCapture = useCallback(
    async (imageData: string) => {
      setCapturedImage(imageData);
      setProcessedImage(null);
      setImageError(null);
      setUseOriginalImage(false);

      // Automatically enhance the image
      const enhanced = await enhanceImage(imageData);
      
      if (enhanced) {
        setProcessedImage(enhanced);
      } else if (enhanceError) {
        setImageError(enhanceError);
      }
    },
    [enhanceImage, enhanceError]
  );

  /**
   * Clear image and reset state
   */
  const handleClearImage = useCallback(() => {
    setCapturedImage(null);
    setProcessedImage(null);
    setImageError(null);
    setUseOriginalImage(false);
    resetEnhance();
  }, [resetEnhance]);

  /**
   * Retry image enhancement
   */
  const handleRetryEnhance = useCallback(async () => {
    if (!capturedImage) return;
    
    setImageError(null);
    setUseOriginalImage(false);
    
    const enhanced = await enhanceImage(capturedImage);
    
    if (enhanced) {
      setProcessedImage(enhanced);
    } else if (enhanceError) {
      setImageError(enhanceError);
    }
  }, [capturedImage, enhanceImage, enhanceError]);

  /**
   * Use original image as fallback
   */
  const handleUseOriginal = useCallback(() => {
    setUseOriginalImage(true);
    setImageError(null);
  }, []);

  const onSubmit = async (data: AddItemFormData) => {
    setIsSubmitting(true);
    try {
      let imageUrl: string | null = null;

      // Upload the image to Supabase storage if we have one
      const imageToUpload = useOriginalImage ? capturedImage : processedImage;
      if (imageToUpload && user?.id) {
        const { path, error: uploadError } = await uploadKitImageFromDataUrl(
          imageToUpload,
          user.id
        );
        
        if (uploadError) {
          console.error("Failed to upload image:", uploadError);
          // Continue without the image rather than failing
        } else if (path) {
          imageUrl = getKitImageUrl(path);
        }
      }

      const input: CreateItemInput = {
        name: data.name,
        quantity: data.quantity,
        type: data.type,
        category: data.category,
        alert_threshold: data.alert_threshold,
        replace_after_use: data.replace_after_use,
        expiration_date: data.expiration_date || null,
        notes: data.notes || null,
        image_url: imageUrl,
      };

      const result = await createItem(input);

      if (result) {
        handleFullReset();
        onOpenChange(false);
        onSuccess?.();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFullReset = () => {
    reset();
    handleClearImage();
  };

  const handleClose = () => {
    handleFullReset();
    onOpenChange(false);
  };

  // Determine which image to show in preview
  const previewImage = useOriginalImage ? capturedImage : (processedImage || capturedImage);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Item</DialogTitle>
          <DialogDescription>
            Add a new item to your first aid kit inventory.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Image Capture */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              Item Photo
            </Label>
            <ImageCapture
              onImageCapture={handleImageCapture}
              previewUrl={previewImage}
              isProcessing={isProcessing}
              processingText="Enhancing image..."
              onClear={handleClearImage}
              disabled={isSubmitting}
            />
            
            {/* Error state with fallback options */}
            {imageError && !useOriginalImage && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3">
                <p className="text-sm text-destructive">{imageError}</p>
                <div className="mt-2 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRetryEnhance}
                    disabled={isProcessing}
                  >
                    Retry
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleUseOriginal}
                  >
                    Use Original Photo
                  </Button>
                </div>
              </div>
            )}
            
            {/* Success indicator */}
            {processedImage && !isProcessing && (
              <p className="text-sm text-green-600 dark:text-green-400">
                Image enhanced successfully
              </p>
            )}
            
            {useOriginalImage && (
              <p className="text-sm text-muted-foreground">
                Using original photo
              </p>
            )}
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Item Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g., Adhesive Bandages (1 inch)"
              {...register("name")}
            />
            {itemName && !watch("name") && (
              <p className="text-xs text-muted-foreground">
                Detected: {itemName}
              </p>
            )}
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Quantity and Alert Threshold */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">
                Quantity <span className="text-destructive">*</span>
              </Label>
              <Input
                id="quantity"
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
              <Label htmlFor="alert_threshold">Alert When Below</Label>
              <Input
                id="alert_threshold"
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
                setValue("category", value)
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
              onValueChange={(value: ItemType) => setValue("type", value)}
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
            <Label htmlFor="expiration_date">Expiration Date</Label>
            <Input
              id="expiration_date"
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
                <Label htmlFor="replace_after_use" className="font-medium">
                  Critical Single-Use Item
                </Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Alert immediately when used (e.g., tourniquet, EpiPen)
              </p>
            </div>
            <Switch
              id="replace_after_use"
              checked={replaceAfterUse}
              onCheckedChange={(checked) =>
                setValue("replace_after_use", checked)
              }
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Input
              id="notes"
              placeholder="Additional information about this item"
              {...register("notes")}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || isLoading || isProcessing}>
              {isSubmitting ? "Adding..." : isProcessing ? "Processing Image..." : "Add Item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
