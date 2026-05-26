import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Users, Bell, DollarSign, Archive, ChevronRight } from 'lucide-react'
import { canAccess } from '@/lib/permissions'
import { ClubMember, Role } from '@/types'

interface Props { params: Promise<{ id: string }> }

export default async function ClubDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user: authUser } } = await supabase.auth.getUser()
  const { data: club } = await supabase.from('clubs').select('*').eq('id', id).single()
  if (!club) notFound()

  let membership: ClubMember | null = null
  if (authUser) {
    const { data } = await supabase
      .from('club_members')
      .select('*')
      .eq('club_id', id)
      .eq('user_id', authUser.id)
      .single()
    membership = data
  }

  const role = (membership?.role ?? null) as Role | null
  const isMember = !!membership
  const isPresident = role === 'president'

  // 가입 신청 여부 확인
  let hasPendingRequest = false
  if (authUser && !isMember) {
    const { data: req } = await supabase
      .from('join_requests')
      .select('id')
      .eq('club_id', id)
      .eq('user_id', authUser.id)
      .eq('status', 'pending')
      .single()
    hasPendingRequest = !!req
  }

  const { count: memberCount } = await supabase
    .from('club_members')
    .select('*', { count: 'exact', head: true })
    .eq('club_id', id)
    .eq('status', 'active')

  const menuItems = [
    { href: `/clubs/${id}/notices`, icon: Bell, label: '공지사항', show: canAccess(role, 'view_notice') },
    { href: `/clubs/${id}/fees`, icon: DollarSign, label: '회비 관리', show: canAccess(role, 'view_fee') },
    { href: `/clubs/${id}/members`, icon: Users, label: '부원 관리', show: isMember },
    { href: `/clubs/${id}/archive`, icon: Archive, label: '아카이브', show: canAccess(role, 'view_archive') },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <span className="mb-2 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">
              {club.category}
            </span>
            <h1 className="text-2xl font-bold text-gray-900">{club.name}</h1>
            <p className="mt-2 text-sm text-gray-500">{club.description}</p>
            <p className="mt-3 text-xs text-gray-400">부원 {memberCount ?? 0}명</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            {isPresident && (
              <Link
                href={`/clubs/${id}/manage`}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
              >
                동아리 관리
              </Link>
            )}
            {!isMember && !hasPendingRequest && authUser && (
              <Link
                href={`/clubs/${id}/join`}
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                가입 신청
              </Link>
            )}
            {hasPendingRequest && (
              <span className="rounded-lg bg-yellow-50 px-3 py-1.5 text-xs font-medium text-yellow-700">
                신청 검토 중
              </span>
            )}
            {!authUser && (
              <Link
                href={`/auth/login`}
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                로그인 후 신청
              </Link>
            )}
          </div>
        </div>
      </div>

      {isMember && (
        <div className="space-y-2">
          {menuItems.filter(m => m.show).map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-indigo-600" />
                <span className="font-medium text-gray-700">{label}</span>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
