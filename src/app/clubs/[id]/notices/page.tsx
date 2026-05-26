import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { canAccess } from '@/lib/permissions'
import { Role, Notice } from '@/types'
import { Plus } from 'lucide-react'

interface Props { params: Promise<{ id: string }> }

export default async function NoticesPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/auth/login')

  const { data: membership } = await supabase
    .from('club_members').select('role').eq('club_id', id).eq('user_id', authUser.id).single()
  if (!membership) notFound()

  const role = membership.role as Role
  const { data: notices } = await supabase
    .from('notices')
    .select('*, author:users(name)')
    .eq('club_id', id)
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">공지사항</h1>
        {canAccess(role, 'write_notice') && (
          <Link
            href={`/clubs/${id}/notices/new`}
            className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" /> 공지 작성
          </Link>
        )}
      </div>

      <div className="space-y-3">
        {notices && notices.length > 0 ? (
          (notices as (Notice & { author: { name: string } })[]).map(notice => (
            <Link
              key={notice.id}
              href={`/clubs/${id}/notices/${notice.id}`}
              className="block rounded-xl border border-gray-200 bg-white p-4 hover:bg-gray-50"
            >
              <h3 className="font-medium text-gray-900">{notice.title}</h3>
              <div className="mt-1 flex items-center gap-2 text-xs text-gray-400">
                <span>{notice.author?.name}</span>
                <span>·</span>
                <span>{new Date(notice.created_at).toLocaleDateString('ko-KR')}</span>
              </div>
            </Link>
          ))
        ) : (
          <p className="py-20 text-center text-sm text-gray-400">등록된 공지가 없습니다.</p>
        )}
      </div>
    </div>
  )
}
