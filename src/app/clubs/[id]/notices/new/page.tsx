'use client'
import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function NewNoticePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) { setError('제목과 내용을 입력해주세요'); return }
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }

    const { error: err } = await supabase.from('notices').insert({
      club_id: id,
      author_id: user.id,
      title,
      content,
    })

    if (err) {
      setError('공지 등록에 실패했습니다.')
    } else {
      router.push(`/clubs/${id}/notices`)
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-xl font-bold text-gray-900">공지 작성</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="제목" value={title} onChange={e => setTitle(e.target.value)} placeholder="공지 제목" />
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">내용</label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={10}
            placeholder="공지 내용을 입력해주세요"
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={() => router.back()}>취소</Button>
          <Button type="submit" loading={loading}>등록하기</Button>
        </div>
      </form>
    </div>
  )
}
