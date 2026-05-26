import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { canAccess } from '@/lib/permissions'
import { Role, FeeTransaction } from '@/types'
import { Plus, TrendingUp, TrendingDown } from 'lucide-react'

interface Props { params: Promise<{ id: string }> }

export default async function FeesPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/auth/login')

  const { data: membership } = await supabase
    .from('club_members').select('role').eq('club_id', id).eq('user_id', authUser.id).single()
  if (!membership) notFound()

  const role = membership.role as Role
  if (!canAccess(role, 'view_fee')) redirect(`/clubs/${id}`)

  const { data: transactions } = await supabase
    .from('fee_transactions')
    .select('*, author:users(name), payer:users!fee_transactions_payer_id_fkey(name)')
    .eq('club_id', id)
    .order('created_at', { ascending: false })

  const income = (transactions ?? []).filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const expense = (transactions ?? []).filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const balance = income - expense

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">회비 관리</h1>
        {canAccess(role, 'manage_fee') && (
          <Link
            href={`/clubs/${id}/fees/new`}
            className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" /> 내역 추가
          </Link>
        )}
      </div>

      {/* 대시보드 */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        {[
          { label: '잔액', value: balance, color: 'text-gray-900' },
          { label: '총 수입', value: income, color: 'text-green-600' },
          { label: '총 지출', value: expense, color: 'text-red-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs text-gray-500">{label}</p>
            <p className={`mt-1 text-lg font-bold ${color}`}>
              {value.toLocaleString('ko-KR')}원
            </p>
          </div>
        ))}
      </div>

      {/* 내역 목록 */}
      <div className="space-y-2">
        {transactions && transactions.length > 0 ? (
          (transactions as FeeTransaction[]).map(t => (
            <div key={t.id} className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center gap-3">
                {t.type === 'income'
                  ? <TrendingUp className="h-4 w-4 text-green-500" />
                  : <TrendingDown className="h-4 w-4 text-red-500" />
                }
                <div>
                  <p className="text-sm font-medium text-gray-900">{t.description}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(t.created_at).toLocaleDateString('ko-KR')}
                    {t.receipt_url && ' · 영수증 첨부'}
                  </p>
                </div>
              </div>
              <span className={`font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString('ko-KR')}원
              </span>
            </div>
          ))
        ) : (
          <p className="py-20 text-center text-sm text-gray-400">내역이 없습니다.</p>
        )}
      </div>
    </div>
  )
}
