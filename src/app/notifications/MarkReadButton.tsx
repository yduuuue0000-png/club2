'use client'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function MarkReadButton({ userId }: { userId: string }) {
  const router = useRouter()
  const supabase = createClient()

  async function handleMarkAll() {
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId)
    router.refresh()
  }

  return (
    <button onClick={handleMarkAll} className="text-xs text-indigo-600 hover:underline">
      전체 읽음 처리
    </button>
  )
}
