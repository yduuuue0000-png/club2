'use client'
import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function JoinPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()
  const [form, setForm] = useState({ name: '', phone: '', department: '', student_id: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = '이름을 입력해주세요'
    if (!form.phone.trim()) errs.phone = '연락처를 입력해주세요'
    if (!form.department.trim()) errs.department = '학과를 입력해주세요'
    if (!form.student_id.trim()) errs.student_id = '학번을 입력해주세요'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }

    const { error } = await supabase.from('join_requests').insert({
      club_id: id,
      user_id: user.id,
      ...form,
    })

    if (error) {
      if (error.code === '23505') setErrors({ name: '이미 가입 신청이 접수되어 있습니다.' })
      else setErrors({ name: '오류가 발생했습니다. 다시 시도해주세요.' })
    } else {
      await supabase.from('notifications').insert({
        user_id: user.id,
        type: 'join_request',
        title: '가입 신청 완료',
        body: '가입 신청이 접수되었습니다. 승인을 기다려주세요.',
      })
      setDone(true)
    }
    setLoading(false)
  }

  if (done) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4">
        <div className="text-center">
          <div className="mb-4 text-5xl">✅</div>
          <h2 className="text-xl font-bold text-gray-900">가입 신청이 완료되었습니다</h2>
          <p className="mt-2 text-sm text-gray-500">회장 승인 후 알림을 드립니다.</p>
          <button
            onClick={() => router.push(`/clubs/${id}`)}
            className="mt-4 text-sm text-indigo-600 hover:underline"
          >
            동아리 페이지로 돌아가기
          </button>
        </div>
      </div>
    )
  }

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value })),
    error: errors[key],
  })

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-bold text-gray-900">가입 신청</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="이름" placeholder="홍길동" {...field('name')} />
          <Input label="연락처" type="tel" placeholder="010-1234-5678" {...field('phone')} />
          <Input label="학과" placeholder="컴퓨터공학과" {...field('department')} />
          <Input label="학번" placeholder="20231234" {...field('student_id')} />
          <Button type="submit" loading={loading} className="w-full" size="lg">신청하기</Button>
        </form>
      </div>
    </div>
  )
}
