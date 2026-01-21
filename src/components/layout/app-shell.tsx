import { Header } from "./header"
import { BottomNav } from "./bottom-nav"

interface AppShellProps {
  children: React.ReactNode
  user?: {
    email?: string
    user_metadata?: {
      avatar_url?: string
      full_name?: string
    }
  } | null
}

export function AppShell({ children, user }: AppShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      {/* Warm gradient background */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, hsl(36 33% 95%) 0%, transparent 60%)'
        }}
      />

      <Header user={user} />

      <main className="relative flex-1 pb-28">
        <div className="container mx-auto max-w-2xl px-4 py-6 sm:px-6">
          {children}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
