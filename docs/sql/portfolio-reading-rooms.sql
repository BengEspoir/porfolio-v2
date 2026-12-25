-- Stage 06: additive migration. Existing submission records and policies preserved.
alter table public.portfolio_submission_requests drop constraint portfolio_submission_requests_kind_check;
alter table public.portfolio_submission_requests add constraint portfolio_submission_requests_kind_check check(kind in ('quote','consultation','message','contact','hiring','cv','access'));
create or replace function public.portfolio_claim_submission(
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
    or p_document->>'kind' is null or p_document->>'kind' not in ('quote','consultation','message','contact','hiring','cv','access')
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


-- Owner-only writes. Server role reads only through the intended application RPC.
create table public.portfolio_reading_rooms(
 environment text not null check(environment in ('preview','production')),
 slug text not null check(slug ~ '^[a-z0-9-]{1,80}$'),
 title text not null check(length(title) between 1 and 150),
 sections jsonb not null check(jsonb_typeof(sections)='array' and jsonb_array_length(sections) between 1 and 40 and octet_length(sections::text)<=200000),
 published boolean not null default false,
 primary key(environment,slug)
);
create table public.portfolio_reading_room_grants(
 token_hash text primary key check(token_hash ~ '^[0-9a-f]{64}$'),
 request_id uuid not null references public.portfolio_submission_requests(request_id),
 environment text not null,
 room_slug text not null,
 issued_at timestamptz not null default now(),
 expires_at timestamptz not null check(expires_at>issued_at and expires_at<=issued_at+interval '7 days'),
 revoked_at timestamptz,
 foreign key(environment,room_slug) references public.portfolio_reading_rooms(environment,slug)
);
create index portfolio_reading_room_grants_request_idx on public.portfolio_reading_room_grants(request_id);
create table public.portfolio_reading_room_rate_limits(
 bucket_key text not null,
 window_start timestamptz not null,
 count integer not null check(count>0),
 primary key(bucket_key,window_start)
);
create index portfolio_reading_room_rate_expiry_idx on public.portfolio_reading_room_rate_limits(window_start);
alter table public.portfolio_reading_rooms enable row level security;
alter table public.portfolio_reading_room_grants enable row level security;
alter table public.portfolio_reading_room_rate_limits enable row level security;
revoke all on table public.portfolio_reading_rooms,public.portfolio_reading_room_grants,public.portfolio_reading_room_rate_limits from public,anon,authenticated,service_role;
grant select on table public.portfolio_reading_rooms,public.portfolio_reading_room_grants to service_role;
grant select,insert,update,delete on table public.portfolio_reading_room_rate_limits to service_role;
create function public.portfolio_open_reading_room(p_environment text,p_slug text,p_token_hash text,p_ip_hash text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare v_now timestamptz; v_window timestamptz; v_result jsonb;
begin
 if p_environment is null or p_environment not in ('preview','production') or p_slug is null or p_slug !~ '^[a-z0-9-]{1,80}$' or p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' or p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then return null; end if;
 -- Separate budget: do not consume the existing inquiry/email rate limit.
 perform pg_catalog.pg_advisory_xact_lock(815203,17423);
 v_now:=pg_catalog.clock_timestamp();
 v_window:=pg_catalog.date_bin(interval '10 minutes',v_now,'2000-01-01 00:00:00+00'::timestamptz);
 delete from public.portfolio_reading_room_rate_limits where window_start<v_now-interval '1 day';
 if exists(select 1 from public.portfolio_reading_room_rate_limits where window_start=v_window and ((bucket_key=p_environment||':ip:'||p_ip_hash and count>=30) or (bucket_key=p_environment||':global' and count>=300))) then return null; end if;
 insert into public.portfolio_reading_room_rate_limits as limits(bucket_key,window_start,count)
 values(p_environment||':ip:'||p_ip_hash,v_window,1),(p_environment||':global',v_window,1)
 on conflict(bucket_key,window_start) do update set count=limits.count+1;
 select jsonb_build_object('title',r.title,'sections',r.sections,'expiresAt',g.expires_at) into v_result
 from public.portfolio_reading_room_grants g join public.portfolio_reading_rooms r on (r.environment,r.slug)=(g.environment,g.room_slug)
 join public.portfolio_submission_requests q on q.request_id=g.request_id
 where g.token_hash=p_token_hash and g.environment=p_environment and g.room_slug=p_slug and g.revoked_at is null and g.expires_at>v_now and r.published
 and q.environment=g.environment and q.kind='access' and q.document->>'scope'=g.room_slug;
 return v_result;
end;
$$;
revoke all on function public.portfolio_open_reading_room(text,text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_open_reading_room(text,text,text,text) to service_role;
