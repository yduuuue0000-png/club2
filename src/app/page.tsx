import Link from 'next/link'
import { Users, Search, Bell, DollarSign } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900">
          대학 동아리를 <span className="text-indigo-600">한 곳에서</span>
        </h1>
        <p className="mt-4 text-lg text-gray-500">
          동아리 탐색부터 가입 신청, 공지, 회비 관리까지 통합 관리
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            href="/clubs"
            className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
          >
            동아리 탐색하기
          </Link>
          <Link
            href="/auth/signup"
            className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
          >
            회원가입
          </Link>
        </div>
      </div>

      <div className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Search, title: '동아리 검색', desc: '카테고리·키워드로 원하는 동아리를 빠르게 탐색' },
          { icon: Users, title: '역할 기반 관리', desc: '회장·임원·총무·부원 계층별 권한 관리' },
          { icon: Bell, title: '실시간 알림', desc: '가입 승인, 공지, 회비 미납 등 즉각 알림' },
          { icon: DollarSign, title: '회비 투명화', desc: '수입·지출 내역과 잔액을 전 부원이 실시간 확인' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-3 inline-flex rounded-lg bg-indigo-50 p-2">
              <Icon className="h-5 w-5 text-indigo-600" />
            </div>
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-gray-500">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
