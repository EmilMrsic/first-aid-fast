import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // Medical Professional input - clean, clinical, functional
        "flex h-10 w-full min-w-0 rounded-md border border-border bg-background px-3 py-2",
        "text-sm placeholder:text-muted-foreground",
        "transition-colors duration-150",
        "outline-none",
        // Focus state - clear ring
        "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20",
        // Invalid state
        "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        // File input styling
        "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        // Disabled state
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted/50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
