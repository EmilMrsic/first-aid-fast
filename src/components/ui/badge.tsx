import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  // Gentle Helper badges - soft, rounded, friendly
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "bg-primary/15 text-primary",
        secondary:
          "bg-secondary text-secondary-foreground",
        destructive:
          "bg-destructive/15 text-destructive",
        outline:
          "border-2 border-border text-foreground bg-transparent",
        // Status badges - semantic colors with soft backgrounds
        success:
          "bg-[hsl(var(--safe))]/12 text-[hsl(var(--safe-foreground))]",
        warning:
          "bg-[hsl(var(--warning))]/12 text-[hsl(var(--warning-foreground))]",
        danger:
          "bg-[hsl(var(--critical))]/12 text-[hsl(var(--critical-foreground))]",
        info:
          "bg-[hsl(var(--info))]/12 text-[hsl(var(--info-foreground))]",
        // Supply status - friendly colors
        stocked:
          "bg-[hsl(var(--safe))]/15 text-[hsl(var(--safe))]",
        low:
          "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning-foreground))]",
        out:
          "bg-[hsl(var(--critical))]/15 text-[hsl(var(--critical))]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
