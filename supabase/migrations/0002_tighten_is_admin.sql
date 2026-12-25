-- is_admin only ever reads the caller's own row, so it does not need definer
-- rights. Making it SECURITY INVOKER means it is bound by RLS like any query.
-- The profiles policy must therefore not call it back (that would recurse).
drop policy "own profile readable" on public.profiles;
create policy "own profile readable" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((select is_admin from public.profiles where id = (select auth.uid())), false);
$$;

-- my_credit_balance stays SECURITY DEFINER (it calls credit_balance, which is
-- service-role only), but must not be reachable without signing in.
-- The security linter still flags it; that is intentional and reviewed:
-- it returns only the caller's own balance.
revoke all on function public.my_credit_balance() from public, anon;
grant execute on function public.my_credit_balance() to authenticated;
