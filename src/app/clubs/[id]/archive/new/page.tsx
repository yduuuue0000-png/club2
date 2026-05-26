'use client'
import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function NewArchivePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) { setError('제목을 입력해주세요'); return }

    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }

    let file_url: string | null = null
    if (file) {
      const { data: uploaded } = await supabase.storage
        .from('archive')
        .upload(`${id}/${Date.now()}_${file.name}`, file)
      if (uploaded) {
        const { data: { publicUrl } } = supabase.storage.from('archive').getPublicUrl(uploaded.path)
        file_url = publicUrl
      }
    }

    const tagList = tags.split(',').map(t => t.trim()).filter(Boolean)

    const { error: err } = await supabase.from('archive_items').insert({
      club_id: id,
      author_id: user.id,
      title,
      description,
      file_url,
      tags: tagList,
      is_public: isPublic,
    })

    if (err) setError('저장에 실패했습니다.')
    else { router.push(`/clubs/${id}/archive`); router.refresh() }
    setLoading(false)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-6 text-xl font-bold text-gray-900">아카이브 업로드</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="제목" value={title} onChange={e => setTitle(e.target.value)} placeholder="제목을 입력해주세요" />
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">설명 (선택)</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <Input
          label="태그 (쉼표로 구분)"
          value={tags}
          onChange={e => setTags(e.target.value)}
          placeholder="MT, 2024봄, 사진"
        />
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">파일 첨부 (선택)</label>
          <input
            type="file"
            onChange={e => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-indigo-700"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} className="rounded" />
          공개 아카이브 (졸업생도 열람 가능)
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={() => router.back()}>취소</Button>
          <Button type="submit" loading={loading}>업로드</Button>
        </div>
      </form>
    </div>
  )
}
