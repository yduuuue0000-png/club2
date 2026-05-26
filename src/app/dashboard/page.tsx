import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ROLE_LABELS, Role, Club } from '@/types'
import { ChevronRight } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/auth/login')

  const { data: profile } = await supabase.from('users').select('*').eq('id', authUser.id).single()
  const { data: memberships } = await supabase
    .from('club_members')
    .select('*, club:clubs(id, name, category)')
    .eq('user_id', authUser.id)
    .eq('status', 'active')

  const { count: unreadCount } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', authUser.id)
    .eq('is_read', false)

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">안녕하세요, {profile?.name}님</h1>
        <p className="mt-1 text-sm text-gray-500">{profile?.department}</p>
        {(unreadCount ?? 0) > 0 && (
          <Link href="/notifications" className="mt-3 inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline">
            읽지 않은 알림 {unreadCount}개 확인하기 →
          </Link>
        )}
      </div>

      <h2 className="mb-3 font-semibold text-gray-700">내 동아리</h2>
      <div className="space-y-2">
        {memberships && memberships.length > 0 ? (
          memberships.map(m => (
            <Link
              key={m.id}
              href={`/clubs/${(m.club as Club).id}`}
              className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm hover:bg-gray-50"
            >
              <div>
                <p className="font-medium text-gray-900">{(m.club as Club).name}</p>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-400">
                  <span>{(m.club as Club).category}</span>
                  <span>·</span>
                  <span className="text-indigo-600">{ROLE_LABELS[m.role as Role]}</span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Link>
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm text-gray-400">아직 가입한 동아리가 없습니다.</p>
            <Link href="/clubs" className="mt-2 inline-block text-sm text-indigo-600 hover:underline">
              동아리 탐색하기 →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
