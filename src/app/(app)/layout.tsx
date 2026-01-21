import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AppShell } from "@/components/layout/app-shell"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/login")
  }

  return (
    <AppShell
      user={{
        email: user.email,
        user_metadata: user.user_metadata as {
          avatar_url?: string
          full_name?: string
        },
      }}
    >
      {children}
    </AppShell>
  )
}
