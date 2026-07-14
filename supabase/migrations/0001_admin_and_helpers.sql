-- ===================================================================
-- 0001 — Admin accounts + shared helpers
--
-- Run this FIRST. Every later migration's Row Level Security policy
-- calls public.is_admin(), and every table uses set_updated_at().
--
-- HOW TO CREATE YOUR FIRST ADMIN
--   1. Supabase Dashboard → Authentication → Users → "Add user"
--      Create a user with your email + a strong password.
--      (Tick "Auto Confirm User" so you can log in immediately.)
--   2. Run this in the SQL Editor, with your email:
--        select public.promote_to_admin('you@your-domain.com');
--   3. Log in at /admin/login.
-- ===================================================================

create extension if not exists pgcrypto;

-- -------------------------------------------------------------------
-- Shared: keep updated_at honest without the app having to remember.
-- -------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -------------------------------------------------------------------
-- Admin allow-list. A row here = this auth user can use /admin.
-- -------------------------------------------------------------------
create table if not exists public.admin_users (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  full_name  text,
  created_at timestamptz not null default now()
);

comment on table public.admin_users is
  'Allow-list of auth users permitted to use the admin panel. Membership is checked by public.is_admin().';

alter table public.admin_users enable row level security;

-- SECURITY DEFINER runs as the function owner, so it reads admin_users
-- with RLS bypassed. That is what stops the policy below from recursing
-- into itself (policy -> is_admin() -> select admin_users -> policy...).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users a
    where a.id = (select auth.uid())
  );
$$;

comment on function public.is_admin() is
  'True when the current request is authenticated as an admin. Safe inside RLS policies (SECURITY DEFINER, no recursion).';

-- Admins may read the allow-list; nobody may edit it from the API.
-- Adding/removing admins is a deliberate SQL Editor action.
drop policy if exists "admins read admin_users" on public.admin_users;
create policy "admins read admin_users"
  on public.admin_users for select
  to authenticated
  using (public.is_admin());

-- -------------------------------------------------------------------
-- Bootstrap helper. Execute is revoked from every API-reachable role,
-- so it can only be called from the SQL Editor / service role.
-- -------------------------------------------------------------------
create or replace function public.promote_to_admin(user_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
begin
  select id into target
  from auth.users
  where lower(email) = lower(user_email);

  if target is null then
    raise exception 'No auth user found with email %. Create the user in Authentication → Users first.', user_email;
  end if;

  insert into public.admin_users (id, email)
  values (target, lower(user_email))
  on conflict (id) do nothing;
end;
$$;

revoke all on function public.promote_to_admin(text) from public;
revoke all on function public.promote_to_admin(text) from anon;
revoke all on function public.promote_to_admin(text) from authenticated;
