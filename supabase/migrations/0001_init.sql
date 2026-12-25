-- Patent credit shop: schema, RLS and money-path functions.
-- Rule: clients only ever READ through RLS. Every write that touches money or
-- credits goes through a SECURITY DEFINER function callable by service_role only.

-- ───────────── profiles ─────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name'));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select is_admin from public.profiles where id = (select auth.uid())), false);
$$;

-- ───────────── products (credit packages) ─────────────
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  summary text not null default '',
  credits integer not null check (credits > 0),
  price integer not null check (price >= 0),          -- KRW, VAT included
  list_price integer check (list_price is null or list_price >= price),
  badge text,
  active boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────────── orders ─────────────
create type public.order_status as enum ('pending', 'paid', 'failed', 'canceled', 'refunded');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique check (char_length(order_no) between 6 and 64),  -- Toss orderId
  user_id uuid not null references auth.users (id) on delete restrict,
  product_id uuid not null references public.products (id),
  product_name text not null,       -- snapshot at purchase time
  credits integer not null check (credits > 0),
  amount integer not null check (amount >= 0),
  buyer_email text,
  status public.order_status not null default 'pending',
  payment_key text unique,
  method text,
  approved_at timestamptz,
  refunded_at timestamptz,
  created_at timestamptz not null default now()
);
create index orders_user_id_idx on public.orders (user_id, created_at desc);
create index orders_product_id_idx on public.orders (product_id);

-- ───────────── credit ledger (balance = sum(delta)) ─────────────
create table public.credit_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete restrict,
  delta integer not null check (delta <> 0),
  reason text not null check (reason in ('purchase', 'consume', 'refund', 'admin')),
  order_id uuid references public.orders (id),
  ref text,                         -- tool document id for 'consume'
  note text,
  created_at timestamptz not null default now()
);
create index credit_ledger_user_idx on public.credit_ledger (user_id);
create index credit_ledger_order_idx on public.credit_ledger (order_id);
-- one grant per order, one charge per tool document
create unique index credit_ledger_purchase_once on public.credit_ledger (order_id) where reason = 'purchase';
create unique index credit_ledger_consume_once on public.credit_ledger (user_id, ref) where reason = 'consume';

-- ───────────── site settings (business info, single row) ─────────────
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  company_name text not null default '',
  ceo_name text not null default '',
  business_no text not null default '',
  ecommerce_no text not null default '',
  address text not null default '',
  phone text not null default '',
  email text not null default '',
  privacy_officer text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1);

-- ───────────── RLS ─────────────
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.site_settings enable row level security;

create policy "own profile readable" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));

create policy "active products readable" on public.products
  for select to anon, authenticated using (active or (select public.is_admin()));
create policy "admins insert products" on public.products
  for insert to authenticated with check ((select public.is_admin()));
create policy "admins update products" on public.products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "own orders readable" on public.orders
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "own ledger readable" on public.credit_ledger
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "settings readable" on public.site_settings
  for select to anon, authenticated using (true);
create policy "admins update settings" on public.site_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ───────────── balance ─────────────
create function public.credit_balance(p_user uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(delta), 0)::integer from public.credit_ledger where user_id = p_user;
$$;

-- Signed-in user's own balance (safe for clients).
create function public.my_credit_balance()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select public.credit_balance((select auth.uid()));
$$;

-- ───────────── money path (service_role only) ─────────────

-- Mark an order paid and grant its credits, atomically and idempotently.
create function public.complete_order(p_order_no text, p_payment_key text, p_method text, p_approved_at timestamptz)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  select * into o from public.orders where order_no = p_order_no for update;
  if not found then
    raise exception 'order_not_found';
  end if;
  if o.status = 'paid' then
    return o;  -- already done: replaying the confirm call grants nothing
  end if;
  if o.status <> 'pending' then
    raise exception 'order_not_pending';
  end if;

  update public.orders
     set status = 'paid', payment_key = p_payment_key, method = p_method, approved_at = p_approved_at
   where id = o.id
  returning * into o;

  insert into public.credit_ledger (user_id, delta, reason, order_id)
  values (o.user_id, o.credits, 'purchase', o.id);
  return o;
end;
$$;

-- Take one credit for a tool document. Idempotent per (user, ref).
create function public.consume_credit(p_user uuid, p_ref text)
returns integer   -- remaining balance
language plpgsql
security definer
set search_path = ''
as $$
declare
  bal integer;
begin
  if p_ref is null or length(p_ref) = 0 then
    raise exception 'ref_required';
  end if;
  -- serialize per user so two concurrent calls cannot both spend the last credit
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 0));

  if exists (select 1 from public.credit_ledger where user_id = p_user and reason = 'consume' and ref = p_ref) then
    return public.credit_balance(p_user);
  end if;

  bal := public.credit_balance(p_user);
  if bal < 1 then
    raise exception 'insufficient_credits';
  end if;

  insert into public.credit_ledger (user_id, delta, reason, ref) values (p_user, -1, 'consume', p_ref);
  return bal - 1;
end;
$$;

-- Refund bookkeeping after the Toss cancel succeeded.
-- Claws back the order's credits, but never more than the user still has.
create function public.refund_order(p_order_id uuid)
returns integer   -- credits clawed back
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
  bal integer;
  take integer;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'order_not_found'; end if;
  if o.status <> 'paid' then raise exception 'order_not_paid'; end if;

  perform pg_advisory_xact_lock(hashtextextended(o.user_id::text, 0));
  bal := public.credit_balance(o.user_id);
  take := least(o.credits, greatest(bal, 0));

  update public.orders set status = 'refunded', refunded_at = now() where id = o.id;
  if take > 0 then
    insert into public.credit_ledger (user_id, delta, reason, order_id)
    values (o.user_id, -take, 'refund', o.id);
  end if;
  return take;
end;
$$;

revoke all on function public.credit_balance(uuid) from public, anon, authenticated;
revoke all on function public.complete_order(text, text, text, timestamptz) from public, anon, authenticated;
revoke all on function public.consume_credit(uuid, text) from public, anon, authenticated;
revoke all on function public.refund_order(uuid) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.my_credit_balance() from public, anon;
grant execute on function public.my_credit_balance() to authenticated;
grant execute on function public.credit_balance(uuid) to service_role;
grant execute on function public.complete_order(text, text, text, timestamptz) to service_role;
grant execute on function public.consume_credit(uuid, text) to service_role;
grant execute on function public.refund_order(uuid) to service_role;

-- ───────────── seed: example packages (TODO: 실제 가격으로 교체) ─────────────
insert into public.products (slug, name, summary, credits, price, list_price, badge, sort) values
  ('single', '1건 이용권', '한 건의 특허 서류를 끝까지 완성해 보세요.', 1, 19900, null, null, 1),
  ('pack-5', '5건 패키지', '여러 아이디어를 동시에 준비하는 팀에 알맞아요.', 5, 89000, 99500, '인기', 2),
  ('pack-10', '10건 패키지', '출원이 잦은 기업·사무소를 위한 가장 알뜰한 선택.', 10, 159000, 199000, '최대 20% 할인', 3);
