"use client"

import { useRouter } from "next/navigation"
import { LogOut, Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface HeaderProps {
  user?: {
    email?: string
    user_metadata?: {
      avatar_url?: string
      full_name?: string
    }
  } | null
}

export function Header({ user }: HeaderProps) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  const userInitials = user?.user_metadata?.full_name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "U"

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        {/* Logo/Brand - Clean, professional */}
        <div className="flex items-center gap-2.5">
          {/* Medical cross icon */}
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <Plus className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col">
            <h1 className="font-display text-base font-semibold tracking-tight text-foreground">
              First Aid Fast
            </h1>
          </div>
        </div>

        {/* User Menu */}
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-9 w-9 rounded-md p-0 hover:bg-muted"
              >
                <Avatar className="h-8 w-8 rounded-md">
                  <AvatarImage
                    src={user.user_metadata?.avatar_url}
                    alt={user.user_metadata?.full_name || "User avatar"}
                  />
                  <AvatarFallback className="rounded-md bg-secondary text-secondary-foreground text-xs font-medium">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 rounded-lg" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  {user.user_metadata?.full_name && (
                    <p className="text-sm font-medium leading-none">
                      {user.user_metadata.full_name}
                    </p>
                  )}
                  {user.email && (
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  )}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="min-h-[40px] cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive rounded-md"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="h-9 w-9" />
        )}
      </div>
    </header>
  )
}
