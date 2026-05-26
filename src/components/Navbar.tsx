'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Bell, LogOut, Users } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { User } from '@/types'

interface NavbarProps {
  user: User | null
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-indigo-600">
          <Users className="h-5 w-5" />
          동아리 플랫폼
        </Link>

        <div className="flex items-center gap-3">
          <Link href="/clubs" className="text-sm text-gray-600 hover:text-gray-900">
            동아리 탐색
          </Link>
          {user ? (
            <>
              <Link href="/notifications" className="relative rounded-full p-1.5 text-gray-500 hover:bg-gray-100">
                <Bell className="h-5 w-5" />
              </Link>
              <Link href="/dashboard" className="text-sm font-medium text-gray-700 hover:text-indigo-600">
                {user.name}
              </Link>
              <button onClick={handleLogout} className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100">
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              href="/auth/login"
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
