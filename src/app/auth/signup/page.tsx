'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { CLUB_LIST } from '@/constants/clubs'

const ALLOWED_DOMAINS = ['ac.kr', 'edu']

function isSchoolEmail(email: string) {
  return ALLOWED_DOMAINS.some(domain => email.endsWith(domain))
}

export default function SignupPage() {
  const supabase = createClient()
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    student_id: '', department: '', phone: '',
    club_name: '', is_president: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = '이름을 입력해주세요'
    if (!isSchoolEmail(form.email)) e.email = '학교 이메일(.ac.kr 또는 .edu)을 사용해주세요'
    if (form.password.length < 8) e.password = '비밀번호는 8자 이상이어야 합니다'
    if (!form.student_id.trim()) e.student_id = '학번을 입력해주세요'
    if (!form.department.trim()) e.department = '학과를 입력해주세요'
    if (!form.phone.trim()) e.phone = '연락처를 입력해주세요'
    if (!form.club_name) e.club_name = '소속 동아리를 선택해주세요'
    return e
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setErrors({})
    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })

    if (error) {
      setErrors({ email: error.message })
      setLoading(false)
      return
    }

    if (data.user) {
      await supabase.from('users').insert({
        id: data.user.id,
        email: form.email,
        name: form.name,
        student_id: form.student_id,
        department: form.department,
        phone: form.phone,
        club_name: form.club_name,
        is_president: form.is_president,
      })
    }

    setDone(true)
    setLoading(false)
  }

  if (done) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4">
        <div className="text-center">
          <div className="mb-4 text-5xl">📧</div>
          <h2 className="text-xl font-bold text-gray-900">인증 메일을 확인해주세요</h2>
          <p className="mt-2 text-sm text-gray-500">{form.email}로 인증 링크를 발송했습니다.</p>
          <Link href="/auth/login" className="mt-4 inline-block text-sm text-indigo-600 hover:underline">
            로그인 페이지로
          </Link>
        </div>
      </div>
    )
  }

  const field = (key: keyof Omit<typeof form, 'is_president' | 'club_name'>) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value })),
    error: errors[key],
  })

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-bold text-gray-900">회원가입</h1>
        <form onSubmit={handleSignup} className="space-y-4">
          <Input label="이름" placeholder="홍길동" {...field('name')} />
          <Input label="학교 이메일" type="email" placeholder="example@university.ac.kr" {...field('email')} />
          <Input label="비밀번호" type="password" placeholder="8자 이상" {...field('password')} />
          <Input label="학번" placeholder="20231234" {...field('student_id')} />
          <Input label="학과" placeholder="컴퓨터공학과" {...field('department')} />
          <Input label="연락처" type="tel" placeholder="010-1234-5678" {...field('phone')} />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">소속 동아리</label>
            <select
              value={form.club_name}
              onChange={e => setForm(f => ({ ...f, club_name: e.target.value }))}
              className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.club_name ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">동아리를 선택해주세요</option>
              {CLUB_LIST.map(club => (
                <option key={club} value={club}>{club}</option>
              ))}
            </select>
            {errors.club_name && <p className="mt-1 text-xs text-red-600">{errors.club_name}</p>}
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.is_president}
              onChange={e => setForm(f => ({ ...f, is_president: e.target.checked }))}
              className="h-4 w-4 rounded border-gray-300 text-indigo-600"
            />
            이 동아리의 회장입니다
          </label>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            가입하기
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-500">
          이미 계정이 있으신가요?{' '}
          <Link href="/auth/login" className="text-indigo-600 hover:underline">로그인</Link>
        </p>
      </div>
    </div>
  )
}
