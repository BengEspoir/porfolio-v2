-- Reviewed schema proposal. Apply ONLY to a dedicated portfolio Supabase project
-- after owner confirms its organization and cost. This is not an applied migration.
begin;

create table public.portfolio_submission_requests (
 request_id uuid primary key,
 environment text not null check (environment in ('preview','production')),
 kind text not null check (kind in ('quote','consultation','message','contact','hiring','cv')),
 document jsonb not null check (jsonb_typeof(document)='object'),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 first_attempt_at timestamptz not null default now(),
 notification_state text not null check (notification_state in ('sending','failed','accepted','review')),
 delivery_attempts integer not null check (delivery_attempts between 1 and 3),
 lease_token uuid,
 lease_until timestamptz,
 provider_id text,
 last_failure text check (last_failure in ('rate_limited','rejected','unconfirmed')),
 followup_status text not null default 'new' check (followup_status in ('new','in_progress','closed')),
 constraint portfolio_submission_lease check (
  (notification_state='sending' and lease_token is not null and lease_until is not null)
  or (notification_state<>'sending' and lease_token is null and lease_until is null)
 ),
 constraint portfolio_submission_provider check (
  (notification_state='accepted' and provider_id is not null) or
  (notification_state<>'accepted' and provider_id is null)
 )
);
create index portfolio_submission_followup_idx on public.portfolio_submission_requests (followup_status,created_at desc);
create table public.portfolio_submission_rate_limits (
 bucket_key text not null,
 window_start timestamptz not null,
 count integer not null check (count>0),
 primary key (bucket_key,window_start)
);
create index portfolio_submission_rate_expiry_idx on public.portfolio_submission_rate_limits (window_start);
alter table public.portfolio_submission_requests enable row level security;
alter table public.portfolio_submission_rate_limits enable row level security;
revoke all on table public.portfolio_submission_requests,public.portfolio_submission_rate_limits from public,anon,authenticated,service_role;
grant select,insert,update on public.portfolio_submission_requests to service_role;
grant select,insert,update,delete on public.portfolio_submission_rate_limits to service_role;
-- No public/authenticated policies: only the trusted server and database owner can access requests.

create function public.portfolio_submission_ready() returns boolean
language sql stable security invoker set search_path='' as $$
 select true;
$$;

create function public.portfolio_claim_submission(
 p_environment text,p_request_id uuid,p_claim_id uuid,p_document jsonb,p_ip_hash text,p_email_hash text
) returns text
language plpgsql security invoker set search_path='' as $$
declare
 v_existing public.portfolio_submission_requests%rowtype;
 v_now timestamptz;
 v_ip_window timestamptz;
 v_email_window timestamptz;
 v_day_window timestamptz;
 v_ip_key text;
 v_email_key text;
 v_global_key constant text:='global:day';
begin
 if p_environment is null or p_environment not in ('preview','production') or p_request_id is null or p_claim_id is null
    or p_document is null or jsonb_typeof(p_document)<>'object'
    or p_document->>'kind' is null or p_document->>'kind' not in ('quote','consultation','message','contact','hiring','cv')
    or p_document->>'email' is null or length(p_document->>'email')>254
    or p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' or p_email_hash is null or p_email_hash !~ '^[0-9a-f]{64}$'
 then raise exception 'Invalid submission claim'; end if;
 -- One short transaction-level lock serializes quota checks and leases across
 -- all instances. The external email request occurs AFTER this transaction ends.
 perform pg_catalog.pg_advisory_xact_lock(815203,17422);
 v_now:=pg_catalog.clock_timestamp();
 select * into v_existing from public.portfolio_submission_requests where request_id=p_request_id;
 if found then
  if v_existing.environment<>p_environment or v_existing.document is distinct from p_document then return 'conflict'; end if;
  if v_existing.notification_state='accepted' then return 'accepted'; end if;
  if v_existing.notification_state='review' then return 'review'; end if;
  if v_existing.notification_state='sending' and v_existing.lease_until>v_now then return 'busy'; end if;
  -- Resend retains idempotency keys for 24h. Stop automated retries BEFORE
  -- that limit; an owner can inspect failed/uncertain records instead.
  if v_existing.delivery_attempts>=3 or v_existing.first_attempt_at<=v_now-interval '23 hours' then
   update public.portfolio_submission_requests
   set notification_state='review',lease_token=null,lease_until=null,updated_at=v_now
   where request_id=p_request_id;
   return 'review';
  end if;
 end if;
 v_ip_key:='ip:'||p_ip_hash;
 v_email_key:='email:'||p_email_hash;
 v_ip_window:=pg_catalog.date_bin(interval '10 minutes',v_now,'2000-01-01 00:00:00+00'::timestamptz);
 v_email_window:=pg_catalog.date_bin(interval '1 hour',v_now,'2000-01-01 00:00:00+00'::timestamptz);
 v_day_window:=pg_catalog.date_bin(interval '1 day',v_now,'2000-01-01 00:00:00+00'::timestamptz);
 delete from public.portfolio_submission_rate_limits where window_start<v_now-interval '2 days';
 if exists(select 1 from public.portfolio_submission_rate_limits where
  (bucket_key=v_ip_key and window_start=v_ip_window and count>=5) or
  (bucket_key=v_email_key and window_start=v_email_window and count>=5) or
  (bucket_key=v_global_key and window_start=v_day_window and count>=50)
 ) then return 'limited'; end if;
 insert into public.portfolio_submission_rate_limits as limits(bucket_key,window_start,count)
 values(v_ip_key,v_ip_window,1),(v_email_key,v_email_window,1),(v_global_key,v_day_window,1)
 on conflict(bucket_key,window_start) do update set count=limits.count+1;
 if v_existing.request_id is null then
  insert into public.portfolio_submission_requests(request_id,environment,kind,document,created_at,updated_at,first_attempt_at,notification_state,delivery_attempts,lease_token,lease_until)
  values(p_request_id,p_environment,p_document->>'kind',p_document,v_now,v_now,v_now,'sending',1,p_claim_id,v_now+interval '2 minutes');
 else
  update public.portfolio_submission_requests
  set notification_state='sending',delivery_attempts=delivery_attempts+1,lease_token=p_claim_id,lease_until=v_now+interval '2 minutes',updated_at=v_now
  where request_id=p_request_id;
 end if;
 return 'send';
end;
$$;

create function public.portfolio_finish_submission(
 p_request_id uuid,p_claim_id uuid,p_provider_id text,p_failure text
) returns boolean
language plpgsql security invoker set search_path='' as $$
declare v_updated integer;
begin
 if p_request_id is null or p_claim_id is null then return false; end if;
 if p_provider_id is not null then
  if length(p_provider_id) not between 1 and 200 or p_failure is not null then return false; end if;
 elsif p_failure is null or p_failure not in ('rate_limited','rejected','unconfirmed') then return false;
 end if;
 -- Serialize with claims, so an old attempt cannot overwrite a later lease.
 perform pg_catalog.pg_advisory_xact_lock(815203,17422);
 update public.portfolio_submission_requests
 set notification_state=case when p_provider_id is not null then 'accepted' else 'failed' end,
     provider_id=p_provider_id,last_failure=p_failure,lease_token=null,lease_until=null,updated_at=pg_catalog.clock_timestamp()
 where request_id=p_request_id and notification_state='sending' and lease_token=p_claim_id;
 get diagnostics v_updated=row_count;
 return v_updated=1;
end;
$$;

revoke all on function public.portfolio_submission_ready() from public,anon,authenticated,service_role;
revoke all on function public.portfolio_claim_submission(text,uuid,uuid,jsonb,text,text) from public,anon,authenticated,service_role;
revoke all on function public.portfolio_finish_submission(uuid,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_submission_ready() to service_role;
grant execute on function public.portfolio_claim_submission(text,uuid,uuid,jsonb,text,text) to service_role;
grant execute on function public.portfolio_finish_submission(uuid,uuid,text,text) to service_role;
commit;
