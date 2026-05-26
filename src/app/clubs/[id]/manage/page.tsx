import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { Role, JoinRequest, User } from '@/types'
import ApproveButtons from './ApproveButtons'

interface Props { params: Promise<{ id: string }> }

export default async function ManagePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/auth/login')

  const { data: membership } = await supabase
    .from('club_members').select('role').eq('club_id', id).eq('user_id', authUser.id).single()
  if (!membership || membership.role !== 'president') notFound()

  const { data: requests } = await supabase
    .from('join_requests')
    .select('*, user:users(name, department)')
    .eq('club_id', id)
    .eq('status', 'pending')
    .order('created_at')

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-xl font-bold text-gray-900">가입 신청 관리</h1>
      {requests && requests.length > 0 ? (
        <div className="space-y-3">
          {(requests as (JoinRequest & { user: User })[]).map(req => (
            <div key={req.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900">{req.name}</p>
                  <p className="mt-0.5 text-xs text-gray-400">{req.department} · {req.student_id}</p>
                  <p className="mt-0.5 text-xs text-gray-400">연락처: {req.phone}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    신청일 {new Date(req.created_at).toLocaleDateString('ko-KR')}
                  </p>
                </div>
                <ApproveButtons requestId={req.id} userId={req.user_id} clubId={id} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-20 text-center text-sm text-gray-400">대기 중인 신청이 없습니다.</p>
      )}
    </div>
  )
}
