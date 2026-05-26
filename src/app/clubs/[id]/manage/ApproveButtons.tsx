'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'

interface Props { requestId: string; userId: string; clubId: string }

export default function ApproveButtons({ requestId, userId, clubId }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState<'approve' | 'reject' | null>(null)

  async function handle(action: 'approve' | 'reject') {
    setLoading(action)
    const status = action === 'approve' ? 'approved' : 'rejected'
    await supabase.from('join_requests').update({ status }).eq('id', requestId)

    if (action === 'approve') {
      await supabase.from('club_members').insert({ club_id: clubId, user_id: userId, role: 'member' })
    }

    await supabase.from('notifications').insert({
      user_id: userId,
      type: action === 'approve' ? 'join_approved' : 'join_rejected',
      title: action === 'approve' ? '가입이 승인되었습니다' : '가입이 거절되었습니다',
      body: action === 'approve'
        ? '동아리 가입이 승인되었습니다. 환영합니다!'
        : '가입 신청이 거절되었습니다.',
    })

    setLoading(null)
    router.refresh()
  }

  return (
    <div className="flex gap-2">
      <Button size="sm" variant="secondary" loading={loading === 'reject'} onClick={() => handle('reject')}>
        거절
      </Button>
      <Button size="sm" loading={loading === 'approve'} onClick={() => handle('approve')}>
        승인
      </Button>
    </div>
  )
}
