"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Shield, Package, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  {
    label: "Readiness",
    href: "/readiness",
    icon: Shield,
    description: "Check readiness",
  },
  {
    label: "Emergency",
    href: "/emergency",
    icon: AlertCircle,
    description: "Get emergency help",
    isPrimary: true,
  },
  {
    label: "My Kit",
    href: "/kit",
    icon: Package,
    description: "Manage inventory",
  },
]

export function BottomNav() {
  const pathname = usePathname()

  // Don't show bottom nav on emergency page
  if (pathname === '/emergency' || pathname.startsWith('/emergency/')) {
    return null
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-t border-border">
      <div className="mx-auto max-w-lg">
        <div className="flex h-16 items-center justify-around px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
            const Icon = item.icon
            const isPrimary = 'isPrimary' in item && item.isPrimary

            // Primary "Emergency" button - centered, prominent
            if (isPrimary) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex flex-col items-center justify-center",
                    "-mt-6"
                  )}
                >
                  {/* Emergency button - clinical red */}
                  <div
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-lg",
                      "bg-[hsl(var(--critical))]",
                      "text-white",
                      "shadow-md",
                      "transition-all duration-150",
                      "hover:bg-[hsl(var(--critical))]/90",
                      "active:scale-95",
                      "ring-4 ring-background"
                    )}
                  >
                    <Icon className="h-6 w-6" strokeWidth={2} />
                  </div>
                  <span className="mt-1 text-[10px] font-semibold text-[hsl(var(--critical))]">
                    {item.label}
                  </span>
                </Link>
              )
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-[48px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-md px-3 py-1.5",
                  "text-xs font-medium transition-colors duration-150",
                  "hover:bg-muted",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-colors duration-150",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                  strokeWidth={isActive ? 2 : 1.5}
                />
                <span className={cn(
                  "transition-colors",
                  isActive && "font-semibold"
                )}>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
      {/* Safe area spacing */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  )
}
