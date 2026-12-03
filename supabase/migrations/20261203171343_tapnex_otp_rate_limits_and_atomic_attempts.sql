alter table public.tapnex_otp_challenges
  add column if not exists request_ip text;

create index if not exists tapnex_otp_request_ip_idx
  on public.tapnex_otp_challenges(request_ip, created_at desc);

create or replace function public.tapnex_increment_otp_attempt(p_challenge_id uuid)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  next_count integer;
begin
  update public.tapnex_otp_challenges
  set attempt_count = attempt_count + 1,
      consumed_at = case when attempt_count + 1 >= 5 then now() else consumed_at end
  where id = p_challenge_id
    and consumed_at is null
    and attempt_count < 5
  returning attempt_count into next_count;

  return next_count;
end;
$$;

revoke all on function public.tapnex_increment_otp_attempt(uuid) from public, anon, authenticated;
grant execute on function public.tapnex_increment_otp_attempt(uuid) to service_role;
