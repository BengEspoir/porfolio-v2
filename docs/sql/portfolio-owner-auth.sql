-- MVP 2 phase 1: additive owner authorization. No account is automatically approved.
create schema portfolio_private;
revoke all on schema portfolio_private from public,anon,authenticated,service_role;
grant usage on schema portfolio_private to authenticated,service_role;
create table portfolio_private.owner_accounts (
 environment text not null check (environment in ('preview','production')),
 user_id uuid not null references auth.users(id) on delete cascade,
 active boolean not null default false,
 approved_at timestamptz not null default now(),
 primary key(environment,user_id)
);
alter table portfolio_private.owner_accounts enable row level security;
revoke all on table portfolio_private.owner_accounts from public,anon,authenticated,service_role;

-- Only returns whether the caller's verified JWT identifies a currently approved
-- account AND live Auth session. Never accepts a caller-supplied user/session ID.
-- SECURITY DEFINER is confined to a non-exposed schema for auth-schema lookup.
create function portfolio_private.owner_session_allowed(p_environment text)
returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(
  p_environment in ('preview','production') and (select auth.uid()) is not null
  and exists(
   select 1 from portfolio_private.owner_accounts a
   join auth.users u on u.id=a.user_id
   join auth.sessions s on s.user_id=u.id
   where a.environment=p_environment and a.active
   and a.user_id=(select auth.uid())
   and s.id=case when (select auth.jwt()->>'session_id') ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
       then (select auth.jwt()->>'session_id')::uuid else null end
   and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,true)
   and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())
   and s.created_at>now()-interval '30 minutes'
   and (s.not_after is null or s.not_after>now())
   and (not exists(select 1 from auth.mfa_factors f where f.user_id=u.id and f.status::text='verified')
        or (s.aal::text='aal2' and (select auth.jwt()->>'aal')='aal2'))
  ),false);
$$;
revoke all on function portfolio_private.owner_session_allowed(text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_session_allowed(text) to authenticated;
create function public.portfolio_owner_session_allowed(p_environment text)
returns boolean language sql stable security invoker set search_path='' as $$
 select portfolio_private.owner_session_allowed(p_environment);
$$;
revoke all on function public.portfolio_owner_session_allowed(text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_session_allowed(text) to authenticated;

-- Separate owner login budget; existing public inquiry quotas unchanged.
create table portfolio_private.owner_login_buckets (
 bucket_key text not null,
 window_start timestamptz not null,
 attempts integer not null check (attempts>0),
 primary key(bucket_key,window_start)
);
alter table portfolio_private.owner_login_buckets enable row level security;
revoke all on table portfolio_private.owner_login_buckets from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_private.owner_login_buckets to service_role;
create index owner_login_expiry_idx on portfolio_private.owner_login_buckets(window_start);
create function public.portfolio_owner_login_budget(p_environment text,p_ip_hash text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_now timestamptz; v_window timestamptz; v_ip text; v_global text;
begin
 if p_environment is null or p_environment not in ('preview','production') or p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17424);
 v_now:=pg_catalog.clock_timestamp();
 v_window:=pg_catalog.date_bin(interval '15 minutes',v_now,'2000-01-01 00:00:00+00'::timestamptz);
 v_ip:=p_environment||':ip:'||p_ip_hash; v_global:=p_environment||':global';
 delete from portfolio_private.owner_login_buckets where window_start<v_now-interval '1 day';
 if exists(select 1 from portfolio_private.owner_login_buckets where window_start=v_window and ((bucket_key=v_ip and attempts>=8) or (bucket_key=v_global and attempts>=80))) then return false; end if;
 insert into portfolio_private.owner_login_buckets as b(bucket_key,window_start,attempts)
 values(v_ip,v_window,1),(v_global,v_window,1)
 on conflict(bucket_key,window_start) do update set attempts=b.attempts+1;
 return true;
end;
$$;
revoke all on function public.portfolio_owner_login_budget(text,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_login_budget(text,text) to service_role;
