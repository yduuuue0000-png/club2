import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Notification } from '@/types'
import MarkReadButton from './MarkReadButton'

export default async function NotificationsPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/auth/login')

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', authUser.id)
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">알림</h1>
        <MarkReadButton userId={authUser.id} />
      </div>

      <div className="space-y-2">
        {notifications && notifications.length > 0 ? (
          (notifications as Notification[]).map(n => (
            <div
              key={n.id}
              className={`rounded-xl border p-4 ${n.is_read ? 'border-gray-100 bg-white' : 'border-indigo-100 bg-indigo-50'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className={`text-sm font-medium ${n.is_read ? 'text-gray-700' : 'text-indigo-900'}`}>
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-sm text-gray-500">{n.body}</p>
                </div>
                {!n.is_read && <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-indigo-500" />}
              </div>
              <p className="mt-2 text-xs text-gray-400">
                {new Date(n.created_at).toLocaleString('ko-KR')}
              </p>
            </div>
          ))
        ) : (
          <p className="py-20 text-center text-sm text-gray-400">알림이 없습니다.</p>
        )}
      </div>
    </div>
  )
}
