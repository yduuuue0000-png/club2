import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { CLUB_CATEGORIES, Club } from '@/types'

interface Props {
  searchParams: Promise<{ q?: string; category?: string }>
}

export default async function ClubsPage({ searchParams }: Props) {
  const { q, category } = await searchParams
  const supabase = await createClient()

  let query = supabase.from('clubs').select('*').order('created_at', { ascending: false })
  if (q) query = query.ilike('name', `%${q}%`)
  if (category) query = query.eq('category', category)

  const { data: clubs } = await query

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">동아리 탐색</h1>

      {/* 검색 폼 */}
      <form className="mb-6 flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            name="q"
            defaultValue={q}
            placeholder="동아리 이름 검색"
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <select
          name="category"
          defaultValue={category}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">전체 카테고리</option>
          {CLUB_CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          검색
        </button>
      </form>

      {/* 동아리 목록 */}
      {clubs && clubs.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(clubs as Club[]).map(club => (
            <Link
              key={club.id}
              href={`/clubs/${club.id}`}
              className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-2 flex items-start justify-between">
                <h3 className="font-semibold text-gray-900">{club.name}</h3>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">
                  {club.category}
                </span>
              </div>
              <p className="line-clamp-2 text-sm text-gray-500">{club.description}</p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center text-gray-400">
          <p>검색 결과가 없습니다.</p>
        </div>
      )}
    </div>
  )
}
