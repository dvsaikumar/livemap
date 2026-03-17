import { createClient } from '@/utils/supabase/server'
import { LogOut, Map, Settings } from 'lucide-react'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="container flex h-16 items-center justify-between px-4 mx-auto">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Map className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">Live-Map</span>
          </Link>

          <div className="flex items-center gap-6 text-sm font-medium">
            <Link href="/dashboard/settings" className="text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline-block">Settings</span>
            </Link>
            <div className="flex items-center gap-2 mr-2 bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-full">
              <img 
                src={user.user_metadata.avatar_url} 
                alt="Avatar" 
                className="w-6 h-6 rounded-full"
              />
              <span className="text-gray-700 hidden sm:inline-block">{user.user_metadata.user_name}</span>
            </div>
            <form action="/auth/signout" method="post">
              <button className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline-block">Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center p-4 sm:p-8">
        {children}
      </main>
    </div>
  )
}
