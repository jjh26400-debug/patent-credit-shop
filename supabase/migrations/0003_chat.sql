-- AI 상담 챗봇: 대화 저장과 호출 제한.
-- 클라이언트는 이 테이블들에 전혀 접근할 수 없다. 서버(service_role)만 읽고 쓴다.

create type public.chat_verdict as enum ('allow', 'deny_offtopic', 'deny_patent', 'rate_limited', 'error');

create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  ip_hash text not null,
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now()
);

create index chat_conversations_last_at on public.chat_conversations (last_at desc);
create index chat_conversations_ip_hash on public.chat_conversations (ip_hash);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  verdict public.chat_verdict,
  created_at timestamptz not null default now()
);

create index chat_messages_conversation on public.chat_messages (conversation_id, created_at);
create index chat_messages_created_at on public.chat_messages (created_at desc);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;
-- 정책을 하나도 만들지 않는다. anon/authenticated 는 아무것도 못 읽고 못 쓴다.

revoke all on public.chat_conversations from anon, authenticated;
revoke all on public.chat_messages from anon, authenticated;

create or replace function public.chat_usage(p_ip_hash text)
returns table (per_minute integer, per_day integer, site_per_day integer)
language sql
security definer
set search_path = public, pg_temp
as $$
  select
    (select count(*)::int from public.chat_messages m
       join public.chat_conversations c on c.id = m.conversation_id
      where m.role = 'user' and c.ip_hash = p_ip_hash
        and m.created_at > now() - interval '1 minute'),
    (select count(*)::int from public.chat_messages m
       join public.chat_conversations c on c.id = m.conversation_id
      where m.role = 'user' and c.ip_hash = p_ip_hash
        and m.created_at > now() - interval '1 day'),
    (select count(*)::int from public.chat_messages
      where role = 'user' and created_at > now() - interval '1 day');
$$;

revoke all on function public.chat_usage(text) from public, anon, authenticated;
grant execute on function public.chat_usage(text) to service_role;

create or replace function public.purge_old_chats()
returns integer
language sql
security definer
set search_path = public, pg_temp
as $$
  with gone as (
    delete from public.chat_conversations
     where last_at < now() - interval '90 days'
    returning 1
  )
  select count(*)::int from gone;
$$;

revoke all on function public.purge_old_chats() from public, anon, authenticated;
grant execute on function public.purge_old_chats() to service_role;
