-- TAPNEX initial account foundation
-- Safe starting point: no wallet balances or payment execution tables are created here.
-- All exposed tables use Row Level Security and owner-scoped policies.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone_e164 text unique,
  tapnex_id text unique,
  avatar_url text,
  country_code text not null default 'NG',
  preferred_currency text not null default 'NGN',
  onboarding_status text not null default 'not_started'
    check (onboarding_status in ('not_started','pending','verified','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.merchant_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  business_name text not null,
  business_category text,
  business_phone text,
  business_email text,
  business_address text,
  tapnex_merchant_id text unique,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists merchant_profiles_owner_idx on public.merchant_profiles(owner_user_id);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  biometric_enabled boolean not null default false,
  transaction_alerts boolean not null default true,
  marketing_updates boolean not null default false,
  default_currency text not null default 'NGN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.merchant_profiles enable row level security;
alter table public.user_preferences enable row level security;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.merchant_profiles to authenticated;
grant select, insert, update on public.user_preferences to authenticated;

drop policy if exists "profile_owner_select" on public.profiles;
create policy "profile_owner_select" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "profile_owner_insert" on public.profiles;
create policy "profile_owner_insert" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "profile_owner_update" on public.profiles;
create policy "profile_owner_update" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "merchant_owner_select" on public.merchant_profiles;
create policy "merchant_owner_select" on public.merchant_profiles for select to authenticated using ((select auth.uid()) = owner_user_id);
drop policy if exists "merchant_owner_insert" on public.merchant_profiles;
create policy "merchant_owner_insert" on public.merchant_profiles for insert to authenticated with check ((select auth.uid()) = owner_user_id);
drop policy if exists "merchant_owner_update" on public.merchant_profiles;
create policy "merchant_owner_update" on public.merchant_profiles for update to authenticated using ((select auth.uid()) = owner_user_id) with check ((select auth.uid()) = owner_user_id);

drop policy if exists "preferences_owner_select" on public.user_preferences;
create policy "preferences_owner_select" on public.user_preferences for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "preferences_owner_insert" on public.user_preferences;
create policy "preferences_owner_insert" on public.user_preferences for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "preferences_owner_update" on public.user_preferences;
create policy "preferences_owner_update" on public.user_preferences for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
