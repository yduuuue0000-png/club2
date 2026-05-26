'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Role, ROLE_LABELS } from '@/types'

const ASSIGNABLE: Role[] = ['executive', 'treasurer', 'member', 'on_leave', 'graduated']

interface Props {
  memberId: string
  userId: string
  currentRole: Role
  clubId: string
}

export default function RoleSelector({ memberId, userId, currentRole, clubId }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [role, setRole] = useState<Role>(currentRole)
  const [loading, setLoading] = useState(false)

  async function handleChange(newRole: Role) {
    setLoading(true)
    await supabase.from('club_members').update({ role: newRole }).eq('id', memberId)
    await supabase.from('notifications').insert({
      user_id: userId,
      type: 'role_changed',
      title: '역할이 변경되었습니다',
      body: `동아리 내 역할이 ${ROLE_LABELS[newRole]}(으)로 변경되었습니다.`,
    })
    setRole(newRole)
    setLoading(false)
    router.refresh()
  }

  return (
    <select
      value={role}
      disabled={loading}
      onChange={e => handleChange(e.target.value as Role)}
      className="rounded-lg border border-gray-300 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
    >
      {ASSIGNABLE.map(r => (
        <option key={r} value={r}>{ROLE_LABELS[r]}</option>
      ))}
    </select>
  )
}
