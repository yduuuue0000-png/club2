'use client'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Trash2 } from 'lucide-react'

export default function DeleteNoticeButton({ clubId, noticeId }: { clubId: string; noticeId: string }) {
  const router = useRouter()
  const supabase = createClient()

  async function handleDelete() {
    if (!confirm('공지를 삭제하시겠습니까?')) return
    await supabase.from('notices').delete().eq('id', noticeId)
    router.push(`/clubs/${clubId}/notices`)
    router.refresh()
  }

  return (
    <button onClick={handleDelete} className="rounded-lg p-2 text-red-500 hover:bg-red-50">
      <Trash2 className="h-4 w-4" />
    </button>
  )
}
