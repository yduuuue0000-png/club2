export type Role =
  | 'president'   // 회장
  | 'executive'   // 임원
  | 'treasurer'   // 총무
  | 'member'      // 일반 부원
  | 'on_leave'    // 휴학생
  | 'graduated'   // 졸업생

export type MemberStatus = 'active' | 'inactive'
export type JoinRequestStatus = 'pending' | 'approved' | 'rejected'
export type TransactionType = 'income' | 'expense'
export type NotificationType =
  | 'join_request'
  | 'join_approved'
  | 'join_rejected'
  | 'notice'
  | 'fee_unpaid'
  | 'event_reminder'
  | 'role_changed'

export interface User {
  id: string
  email: string
  name: string
  student_id: string
  department: string
  phone: string
  created_at: string
}

export interface Club {
  id: string
  name: string
  category: string
  description: string
  thumbnail_url: string | null
  created_by: string
  created_at: string
}

export interface ClubMember {
  id: string
  club_id: string
  user_id: string
  role: Role
  status: MemberStatus
  joined_at: string
  user?: User
  club?: Club
}

export interface JoinRequest {
  id: string
  club_id: string
  user_id: string
  name: string
  phone: string
  department: string
  student_id: string
  status: JoinRequestStatus
  created_at: string
  user?: User
  club?: Club
}

export interface Notice {
  id: string
  club_id: string
  author_id: string
  title: string
  content: string
  created_at: string
  updated_at: string
  author?: User
}

export interface Event {
  id: string
  club_id: string
  author_id: string
  title: string
  description: string
  deadline: string
  options: string[]
  created_at: string
}

export interface EventResponse {
  id: string
  event_id: string
  user_id: string
  selected_option: string
  created_at: string
}

export interface FeeTransaction {
  id: string
  club_id: string
  author_id: string
  type: TransactionType
  amount: number
  description: string
  receipt_url: string | null
  payer_id: string | null
  due_date: string | null
  created_at: string
  author?: User
  payer?: User
}

export interface Subgroup {
  id: string
  club_id: string
  name: string
  description: string
  created_by: string
  created_at: string
}

export interface SubgroupMember {
  id: string
  subgroup_id: string
  user_id: string
  role: 'leader' | 'member'
  joined_at: string
}

export interface ArchiveItem {
  id: string
  club_id: string
  author_id: string
  title: string
  description: string
  file_url: string | null
  tags: string[]
  is_public: boolean
  created_at: string
  author?: User
}

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  body: string
  is_read: boolean
  created_at: string
}

export const ROLE_LABELS: Record<Role, string> = {
  president: '회장',
  executive: '임원',
  treasurer: '총무',
  member: '일반 부원',
  on_leave: '휴학생',
  graduated: '졸업생',
}

export const ROLE_HIERARCHY: Record<Role, number> = {
  president: 6,
  executive: 5,
  treasurer: 4,
  member: 3,
  on_leave: 2,
  graduated: 1,
}

export const CLUB_CATEGORIES = [
  '학술',
  '봉사',
  '스포츠',
  '문화/예술',
  '창업',
  '종교',
  '친목',
  '기타',
]
