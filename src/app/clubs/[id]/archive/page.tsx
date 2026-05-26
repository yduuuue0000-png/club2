import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { canAccess } from '@/lib/permissions'
import { Role, ArchiveItem } from '@/types'
import { Plus, FileText, Image as ImageIcon } from 'lucide-react'

interface Props { params: Promise<{ id: string }> }

export default async function ArchivePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/auth/login')

  const { data: membership } = await supabase
    .from('club_members').select('role').eq('club_id', id).eq('user_id', authUser.id).single()

  const role = (membership?.role ?? null) as Role | null
  if (!canAccess(role, 'view_archive')) redirect(`/clubs/${id}`)

  let query = supabase.from('archive_items').select('*, author:users(name)').eq('club_id', id)
  if (role === 'graduated') query = query.eq('is_public', true)
  const { data: items } = await query.order('created_at', { ascending: false })

  const canUpload = role && !['graduated', 'on_leave'].includes(role)

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">아카이브</h1>
        {canUpload && (
          <Link
            href={`/clubs/${id}/archive/new`}
            className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" /> 업로드
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items && items.length > 0 ? (
          (items as ArchiveItem[]).map(item => (
            <div key={item.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center gap-2">
                {item.file_url?.match(/\.(jpg|jpeg|png|gif|webp)$/i)
                  ? <ImageIcon className="h-4 w-4 text-indigo-500" />
                  : <FileText className="h-4 w-4 text-gray-400" />
                }
                <h3 className="font-medium text-gray-900 line-clamp-1">{item.title}</h3>
                {item.is_public && (
                  <span className="ml-auto rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700">공개</span>
                )}
              </div>
              {item.description && <p className="mb-2 text-xs text-gray-500 line-clamp-2">{item.description}</p>}
              <div className="flex flex-wrap gap-1">
                {item.tags.map(tag => (
                  <span key={tag} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">#{tag}</span>
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                <span>{new Date(item.created_at).toLocaleDateString('ko-KR')}</span>
                {item.file_url && (
                  <a href={item.file_url} target="_blank" rel="noopener noreferrer"
                    className="text-indigo-600 hover:underline">
                    파일 보기
                  </a>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="col-span-2 py-20 text-center text-sm text-gray-400">아카이브가 비어 있습니다.</p>
        )}
      </div>
    </div>
  )
}
