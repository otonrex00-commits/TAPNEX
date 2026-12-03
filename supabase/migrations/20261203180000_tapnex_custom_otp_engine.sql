create table if not exists public.tapnex_otp_challenges (
  id uuid primary key default gen_random_uuid(),
  destination text not null,
  channel text not null check (channel in ('email','sms','whatsapp')),
  purpose text not null check (purpose in ('signup','phone_verification')),
  user_id uuid references auth.users(id) on delete cascade,
  code_hash text not null,
  attempt_count integer not null default 0 check (attempt_count between 0 and 5),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  delivery_provider text,
  delivery_message_id text
);
create index if not exists tapnex_otp_lookup_idx
  on public.tapnex_otp_challenges(destination, channel, purpose, created_at desc);
create unique index if not exists tapnex_otp_one_active_challenge_idx
  on public.tapnex_otp_challenges(destination, channel, purpose)
  where consumed_at is null;
alter table public.tapnex_otp_challenges enable row level security;
revoke all on public.tapnex_otp_challenges from public, anon, authenticated;
grant all on public.tapnex_otp_challenges to service_role;
