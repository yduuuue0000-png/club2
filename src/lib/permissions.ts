import { Role, ROLE_HIERARCHY } from '@/types'

type Feature =
  | 'view_club_internal'
  | 'apply_join'
  | 'view_notice'
  | 'write_notice'
  | 'create_event'
  | 'view_fee'
  | 'manage_fee'
  | 'manage_roles'
  | 'approve_join'
  | 'manage_subgroup'
  | 'view_archive'

const FEATURE_MIN_ROLE: Record<Feature, number> = {
  view_club_internal: ROLE_HIERARCHY['graduated'],
  apply_join: 0,
  view_notice: ROLE_HIERARCHY['graduated'],
  write_notice: ROLE_HIERARCHY['executive'],
  create_event: ROLE_HIERARCHY['executive'],
  view_fee: ROLE_HIERARCHY['on_leave'],
  manage_fee: ROLE_HIERARCHY['treasurer'],
  manage_roles: ROLE_HIERARCHY['president'],
  approve_join: ROLE_HIERARCHY['president'],
  manage_subgroup: ROLE_HIERARCHY['executive'],
  view_archive: ROLE_HIERARCHY['graduated'],
}

export function canAccess(role: Role | null, feature: Feature): boolean {
  if (role === null) {
    return feature === 'apply_join'
  }
  // 총무는 회비 관리만 가능하고 임원 권한은 없음
  if (role === 'treasurer' && feature === 'write_notice') return false
  if (role === 'treasurer' && feature === 'create_event') return false
  if (role === 'treasurer' && feature === 'manage_subgroup') return false

  return ROLE_HIERARCHY[role] >= FEATURE_MIN_ROLE[feature]
}
