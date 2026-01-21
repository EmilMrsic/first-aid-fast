import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  // Base styles - Clean, professional, clinical
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        // Primary - Medical blue, trustworthy
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
        // Destructive - Medical red, clear urgency
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        // Outline - Clean borders
        outline:
          "border border-border bg-background hover:bg-muted hover:border-muted-foreground/40",
        // Secondary - Light gray
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        // Ghost - Minimal
        ghost:
          "hover:bg-muted hover:text-foreground",
        // Link - Simple underline
        link:
          "text-primary underline-offset-4 hover:underline",
        // Emergency action - Red, prominent
        emergency:
          "bg-[hsl(var(--critical))] text-white shadow-md hover:bg-[hsl(var(--critical))]/90 font-semibold",
        // Safe/success action - Medical green
        safe:
          "bg-[hsl(var(--safe))] text-white shadow-sm hover:bg-[hsl(var(--safe))]/90",
        // Soft - Subtle background
        soft:
          "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground",
      },
      size: {
        default: "h-10 px-4 py-2 text-sm rounded-md",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-lg px-6 text-base",
        xl: "h-14 rounded-lg px-8 text-lg font-semibold",
        icon: "h-10 w-10 rounded-md",
        "icon-sm": "h-8 w-8 rounded-md",
        "icon-lg": "h-12 w-12 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
