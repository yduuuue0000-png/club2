import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { Role, ROLE_LABELS, ClubMember, User } from '@/types'
import RoleSelector from './RoleSelector'

interface Props { params: Promise<{ id: string }> }

export default async function MembersPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/auth/login')

  const { data: myMembership } = await supabase
    .from('club_members').select('role').eq('club_id', id).eq('user_id', authUser.id).single()
  if (!myMembership) notFound()

  const role = myMembership.role as Role
  const isPresident = role === 'president'

  const { data: members } = await supabase
    .from('club_members')
    .select('*, user:users(id, name, department, student_id)')
    .eq('club_id', id)
    .eq('status', 'active')
    .order('joined_at')

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-xl font-bold text-gray-900">부원 관리</h1>
      <div className="space-y-2">
        {(members as (ClubMember & { user: User })[])?.map(member => (
          <div key={member.id} className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
            <div>
              <p className="font-medium text-gray-900">{member.user?.name}</p>
              <p className="text-xs text-gray-400">{member.user?.department} · {member.user?.student_id}</p>
            </div>
            {isPresident && member.user_id !== authUser.id ? (
              <RoleSelector
                memberId={member.id}
                userId={member.user_id}
                currentRole={member.role as Role}
                clubId={id}
              />
            ) : (
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                {ROLE_LABELS[member.role as Role]}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
