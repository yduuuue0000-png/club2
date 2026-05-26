import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { canAccess } from '@/lib/permissions'
import { Role } from '@/types'
import DeleteNoticeButton from './DeleteNoticeButton'

interface Props { params: Promise<{ id: string; nid: string }> }

export default async function NoticeDetailPage({ params }: Props) {
  const { id, nid } = await params
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/auth/login')

  const { data: notice } = await supabase
    .from('notices').select('*, author:users(name)').eq('id', nid).single()
  if (!notice) notFound()

  const { data: membership } = await supabase
    .from('club_members').select('role').eq('club_id', id).eq('user_id', authUser.id).single()
  if (!membership) redirect(`/clubs/${id}`)

  const role = membership.role as Role
  const canDelete = canAccess(role, 'write_notice') || notice.author_id === authUser.id

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-start justify-between">
          <h1 className="text-xl font-bold text-gray-900">{notice.title}</h1>
          {canDelete && <DeleteNoticeButton clubId={id} noticeId={nid} />}
        </div>
        <div className="mb-6 flex items-center gap-2 text-xs text-gray-400">
          <span>{(notice.author as { name: string })?.name}</span>
          <span>·</span>
          <span>{new Date(notice.created_at).toLocaleDateString('ko-KR')}</span>
          {notice.updated_at !== notice.created_at && <span>(수정됨)</span>}
        </div>
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">{notice.content}</div>
      </div>
    </div>
  )
}
