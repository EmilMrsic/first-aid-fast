"use client"

import { Phone } from "lucide-react"
import { cn } from "@/lib/utils"

interface EmergencyButtonProps {
  severity?: "emergency" | "urgent" | "non-urgent" | string
  className?: string
}

export function EmergencyButton({ severity, className }: EmergencyButtonProps) {
  // Only show button when severity is "emergency"
  if (severity !== "emergency") {
    return null
  }

  return (
    <a
      href="tel:911"
      className={cn(
        "group relative flex min-h-[64px] w-full items-center justify-center gap-3 rounded-xl bg-red-600 px-6 py-4 text-lg font-bold text-white shadow-lg transition-all",
        "hover:bg-red-700 hover:shadow-xl",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500 focus-visible:ring-offset-2",
        "active:scale-[0.98]",
        className
      )}
    >
      {/* Pulsing background animation */}
      <span className="absolute inset-0 rounded-xl bg-red-500 animate-ping opacity-20" />
      <span className="absolute inset-0 rounded-xl bg-red-600 animate-pulse opacity-30" />

      {/* Content */}
      <span className="relative flex items-center gap-3">
        <Phone className="h-6 w-6" />
        <span>Call 911 Now</span>
      </span>
    </a>
  )
}
