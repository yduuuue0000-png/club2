'use client'
import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function NewFeePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()
  const [type, setType] = useState<'income' | 'expense'>('income')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || !description.trim()) { setError('금액과 항목명을 입력해주세요'); return }
    const amountNum = parseInt(amount.replace(/,/g, ''))
    if (isNaN(amountNum) || amountNum <= 0) { setError('유효한 금액을 입력해주세요'); return }

    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }

    let receipt_url: string | null = null
    if (receiptFile) {
      const { data: uploaded } = await supabase.storage
        .from('receipts')
        .upload(`${id}/${Date.now()}_${receiptFile.name}`, receiptFile)
      if (uploaded) {
        const { data: { publicUrl } } = supabase.storage.from('receipts').getPublicUrl(uploaded.path)
        receipt_url = publicUrl
      }
    }

    const { error: err } = await supabase.from('fee_transactions').insert({
      club_id: id,
      author_id: user.id,
      type,
      amount: amountNum,
      description,
      receipt_url,
    })

    if (err) setError('저장에 실패했습니다.')
    else { router.push(`/clubs/${id}/fees`); router.refresh() }
    setLoading(false)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-6 text-xl font-bold text-gray-900">회비 내역 추가</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">유형</label>
          <div className="flex gap-3">
            {(['income', 'expense'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`flex-1 rounded-lg border py-2 text-sm font-medium transition-colors ${
                  type === t
                    ? t === 'income' ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {t === 'income' ? '수입' : '지출'}
              </button>
            ))}
          </div>
        </div>
        <Input
          label="금액 (원)"
          type="number"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder="10000"
          min="1"
        />
        <Input
          label="항목명"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="회비 납부 / MT 식비 등"
        />
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">영수증 첨부 (선택)</label>
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={e => setReceiptFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-indigo-700"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={() => router.back()}>취소</Button>
          <Button type="submit" loading={loading}>저장하기</Button>
        </div>
      </form>
    </div>
  )
}
