-- =============================================
-- 대학 동아리 통합 관리 플랫폼 스키마
-- =============================================

-- pgcrypto 확장 (암호화용)
create extension if not exists pgcrypto;

-- =============================================
-- ENUM 타입
-- =============================================
create type role_type as enum ('president','executive','treasurer','member','on_leave','graduated');
create type member_status as enum ('active','inactive');
create type join_request_status as enum ('pending','approved','rejected');
create type transaction_type as enum ('income','expense');
create type notification_type as enum (
  'join_request','join_approved','join_rejected','notice',
  'fee_unpaid','event_reminder','role_changed'
);

-- =============================================
-- users (auth.users 와 연동)
-- =============================================
create table public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null unique,
  name        text not null,
  student_id  text not null,    -- 앱 레이어에서 암호화 후 저장
  department  text not null,
  phone       text not null,    -- 앱 레이어에서 암호화 후 저장
  created_at  timestamptz default now()
);

-- =============================================
-- clubs
-- =============================================
create table public.clubs (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  category      text not null,
  description   text,
  thumbnail_url text,
  created_by    uuid references public.users(id),
  created_at    timestamptz default now()
);

create index idx_clubs_name on public.clubs using gin(to_tsvector('simple', name));
create index idx_clubs_category on public.clubs(category);

-- =============================================
-- club_members
-- =============================================
create table public.club_members (
  id         uuid primary key default gen_random_uuid(),
  club_id    uuid not null references public.clubs(id) on delete cascade,
  user_id    uuid not null references public.users(id) on delete cascade,
  role       role_type not null default 'member',
  status     member_status not null default 'active',
  joined_at  timestamptz default now(),
  unique(club_id, user_id)
);

-- =============================================
-- join_requests
-- =============================================
create table public.join_requests (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  user_id     uuid not null references public.users(id) on delete cascade,
  name        text not null,
  phone       text not null,
  department  text not null,
  student_id  text not null,
  status      join_request_status not null default 'pending',
  created_at  timestamptz default now(),
  unique(club_id, user_id)
);

-- =============================================
-- notices
-- =============================================
create table public.notices (
  id         uuid primary key default gen_random_uuid(),
  club_id    uuid not null references public.clubs(id) on delete cascade,
  author_id  uuid not null references public.users(id),
  title      text not null,
  content    text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- =============================================
-- events (수요조사)
-- =============================================
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  author_id   uuid not null references public.users(id),
  title       text not null,
  description text,
  options     text[] not null default '{}',
  deadline    timestamptz not null,
  created_at  timestamptz default now()
);

create table public.event_responses (
  id              uuid primary key default gen_random_uuid(),
  event_id        uuid not null references public.events(id) on delete cascade,
  user_id         uuid not null references public.users(id) on delete cascade,
  selected_option text not null,
  created_at      timestamptz default now(),
  unique(event_id, user_id)
);

-- =============================================
-- fee_transactions
-- =============================================
create table public.fee_transactions (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  author_id   uuid not null references public.users(id),
  type        transaction_type not null,
  amount      integer not null check (amount > 0),
  description text not null,
  receipt_url text,
  payer_id    uuid references public.users(id),
  due_date    date,
  created_at  timestamptz default now()
);

-- =============================================
-- subgroups
-- =============================================
create table public.subgroups (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  name        text not null,
  description text,
  created_by  uuid not null references public.users(id),
  created_at  timestamptz default now()
);

create table public.subgroup_members (
  id           uuid primary key default gen_random_uuid(),
  subgroup_id  uuid not null references public.subgroups(id) on delete cascade,
  user_id      uuid not null references public.users(id) on delete cascade,
  role         text not null default 'member' check (role in ('leader','member')),
  joined_at    timestamptz default now(),
  unique(subgroup_id, user_id)
);

-- =============================================
-- archive_items
-- =============================================
create table public.archive_items (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  author_id   uuid not null references public.users(id),
  title       text not null,
  description text,
  file_url    text,
  tags        text[] not null default '{}',
  is_public   boolean not null default false,
  created_at  timestamptz default now()
);

create index idx_archive_tags on public.archive_items using gin(tags);
create index idx_archive_created_at on public.archive_items(created_at desc);

-- =============================================
-- notifications
-- =============================================
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.users(id) on delete cascade,
  type       notification_type not null,
  title      text not null,
  body       text not null,
  is_read    boolean not null default false,
  created_at timestamptz default now()
);

create index idx_notifications_user on public.notifications(user_id, is_read, created_at desc);

-- =============================================
-- RLS 활성화
-- =============================================
alter table public.users          enable row level security;
alter table public.clubs          enable row level security;
alter table public.club_members   enable row level security;
alter table public.join_requests  enable row level security;
alter table public.notices        enable row level security;
alter table public.events         enable row level security;
alter table public.event_responses enable row level security;
alter table public.fee_transactions enable row level security;
alter table public.subgroups      enable row level security;
alter table public.subgroup_members enable row level security;
alter table public.archive_items  enable row level security;
alter table public.notifications  enable row level security;

-- =============================================
-- RLS 정책
-- =============================================

-- users: 본인만 수정, 전체 열람
create policy "users_select" on public.users for select using (true);
create policy "users_insert" on public.users for insert with check (auth.uid() = id);
create policy "users_update" on public.users for update using (auth.uid() = id);

-- clubs: 전체 열람, 인증 사용자 생성
create policy "clubs_select" on public.clubs for select using (true);
create policy "clubs_insert" on public.clubs for insert with check (auth.uid() is not null);

-- club_members: 해당 동아리 멤버만 열람
create policy "club_members_select" on public.club_members for select
  using (auth.uid() = user_id or exists (
    select 1 from public.club_members cm where cm.club_id = club_members.club_id and cm.user_id = auth.uid()
  ));
create policy "club_members_insert" on public.club_members for insert with check (auth.uid() is not null);
create policy "club_members_update" on public.club_members for update using (auth.uid() is not null);

-- join_requests: 신청자 본인 또는 해당 동아리 회장
create policy "join_requests_select" on public.join_requests for select
  using (auth.uid() = user_id or exists (
    select 1 from public.club_members cm
    where cm.club_id = join_requests.club_id and cm.user_id = auth.uid() and cm.role = 'president'
  ));
create policy "join_requests_insert" on public.join_requests for insert with check (auth.uid() = user_id);
create policy "join_requests_update" on public.join_requests for update using (exists (
  select 1 from public.club_members cm
  where cm.club_id = join_requests.club_id and cm.user_id = auth.uid() and cm.role = 'president'
));

-- notices: 동아리 멤버 열람, 임원 이상 작성
create policy "notices_select" on public.notices for select
  using (exists (select 1 from public.club_members cm where cm.club_id = notices.club_id and cm.user_id = auth.uid()));
create policy "notices_insert" on public.notices for insert with check (exists (
  select 1 from public.club_members cm
  where cm.club_id = notices.club_id and cm.user_id = auth.uid()
  and cm.role in ('president','executive')
));
create policy "notices_update" on public.notices for update using (author_id = auth.uid());
create policy "notices_delete" on public.notices for delete using (author_id = auth.uid() or exists (
  select 1 from public.club_members cm
  where cm.club_id = notices.club_id and cm.user_id = auth.uid() and cm.role = 'president'
));

-- events: 동아리 멤버 열람
create policy "events_select" on public.events for select
  using (exists (select 1 from public.club_members cm where cm.club_id = events.club_id and cm.user_id = auth.uid()));
create policy "events_insert" on public.events for insert with check (exists (
  select 1 from public.club_members cm
  where cm.club_id = events.club_id and cm.user_id = auth.uid()
  and cm.role in ('president','executive')
));

-- event_responses: 본인 응답만
create policy "event_responses_select" on public.event_responses for select using (auth.uid() = user_id);
create policy "event_responses_insert" on public.event_responses for insert with check (auth.uid() = user_id);

-- fee_transactions: 동아리 멤버 열람 (휴학생 이상), 총무/회장 작성
create policy "fee_select" on public.fee_transactions for select
  using (exists (
    select 1 from public.club_members cm
    where cm.club_id = fee_transactions.club_id and cm.user_id = auth.uid()
    and cm.role in ('president','executive','treasurer','member','on_leave')
  ));
create policy "fee_insert" on public.fee_transactions for insert with check (exists (
  select 1 from public.club_members cm
  where cm.club_id = fee_transactions.club_id and cm.user_id = auth.uid()
  and cm.role in ('president','treasurer')
));

-- subgroups: 해당 클럽 멤버 열람, 임원 이상 생성
create policy "subgroups_select" on public.subgroups for select
  using (exists (select 1 from public.club_members cm where cm.club_id = subgroups.club_id and cm.user_id = auth.uid()));
create policy "subgroups_insert" on public.subgroups for insert with check (exists (
  select 1 from public.club_members cm
  where cm.club_id = subgroups.club_id and cm.user_id = auth.uid()
  and cm.role in ('president','executive')
));

-- subgroup_members: 해당 서브그룹 멤버만 열람
create policy "subgroup_members_select" on public.subgroup_members for select
  using (auth.uid() = user_id or exists (
    select 1 from public.subgroup_members sm where sm.subgroup_id = subgroup_members.subgroup_id and sm.user_id = auth.uid()
  ));
create policy "subgroup_members_insert" on public.subgroup_members for insert with check (auth.uid() is not null);

-- archive_items: 멤버 열람 + 공개 항목은 졸업생도 열람
create policy "archive_select" on public.archive_items for select
  using (
    is_public = true
    or exists (select 1 from public.club_members cm where cm.club_id = archive_items.club_id and cm.user_id = auth.uid())
  );
create policy "archive_insert" on public.archive_items for insert with check (exists (
  select 1 from public.club_members cm
  where cm.club_id = archive_items.club_id and cm.user_id = auth.uid()
  and cm.role in ('president','executive','treasurer','member')
));

-- notifications: 본인 알림만
create policy "notifications_select" on public.notifications for select using (auth.uid() = user_id);
create policy "notifications_insert" on public.notifications for insert with check (auth.uid() is not null);
create policy "notifications_update" on public.notifications for update using (auth.uid() = user_id);
