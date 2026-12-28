-- Preview owner email verification; never promotes an Auth JWT to AAL2.
alter table portfolio_private.owner_accounts add column otp_email text;
create table portfolio_private.owner_email_codes (
 challenge_id uuid primary key,
 environment text not null check(environment in ('preview','production')),
 user_id uuid not null,
 session_id uuid not null,
 email text not null,
 digest text not null check(digest ~ '^[0-9a-f]{64}$'),
 issued_at timestamptz not null default now(),
 expires_at timestamptz not null,
 attempts integer not null default 0 check(attempts between 0 and 5),
 invalidated boolean not null default false,
 verified_at timestamptz
);
alter table portfolio_private.owner_email_codes enable row level security;
revoke all on table portfolio_private.owner_email_codes from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_private.owner_email_codes to service_role;
create index owner_email_codes_owner_idx on portfolio_private.owner_email_codes(environment,user_id,issued_at desc);
create index owner_email_codes_session_idx on portfolio_private.owner_email_codes(environment,session_id,issued_at desc);

-- The signed JWT is checked by PostgREST; the session and pinned mailbox are
-- checked against live database rows. A password AMR is mandatory.
create function portfolio_private.owner_email_state(p_environment text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_session uuid; v_email text; v_code portfolio_private.owner_email_codes%rowtype;
begin
 if v_user is null or p_environment is null or p_environment not in ('preview','production') then return '{"stage":"denied"}'; end if;
 if coalesce(auth.jwt()->>'session_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then return '{"stage":"denied"}'; end if;
 if not exists(select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt()->'amr')='array' then auth.jwt()->'amr' else '[]'::jsonb end) as m(value) where m.value->>'method'='password') then return '{"stage":"denied"}'; end if;
 v_session:=(auth.jwt()->>'session_id')::uuid;
 select a.otp_email into v_email from portfolio_private.owner_accounts a
 join auth.users u on u.id=a.user_id join auth.sessions s on s.id=v_session and s.user_id=u.id
 where a.environment=p_environment and a.user_id=v_user and a.active and a.otp_email is not null
 and lower(u.email)=a.otp_email and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,true)
 and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())
 and s.created_at>now()-interval '30 minutes' and (s.not_after is null or s.not_after>now());
 if not found then return '{"stage":"denied"}'; end if;
 select * into v_code from portfolio_private.owner_email_codes c where c.environment=p_environment and c.user_id=v_user and c.session_id=v_session and c.email=v_email and not c.invalidated order by c.issued_at desc,c.challenge_id desc limit 1;
 if found and v_code.verified_at is not null then return jsonb_build_object('stage','verified','userId',v_user,'sessionId',v_session,'email',v_email); end if;
 return jsonb_build_object('stage','challenge','userId',v_user,'sessionId',v_session,'email',v_email,'challengeId',case when v_code.expires_at>now() and v_code.attempts<5 then v_code.challenge_id else null end);
end; $$;
revoke all on function portfolio_private.owner_email_state(text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_email_state(text) to authenticated;
create function public.portfolio_owner_email_state(p_environment text)
returns jsonb language sql stable security invoker set search_path='' as $$ select portfolio_private.owner_email_state(p_environment); $$;
revoke all on function public.portfolio_owner_email_state(text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_email_state(text) to authenticated;

-- Only the trusted application server can create or verify digests.
-- It obtains user/session/mailbox from the authenticated state RPC, never client input.
create function public.portfolio_owner_email_issue(p_environment text,p_user_id uuid,p_session_id uuid,p_email text,p_challenge_id uuid,p_digest text)
returns text language plpgsql security invoker set search_path='' as $$
declare v_now timestamptz;
begin
 if p_environment is null or p_environment not in ('preview','production') or p_user_id is null or p_session_id is null or p_challenge_id is null or p_email is null or length(p_email)>254 or p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then return 'denied'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('owner-email:'||p_environment||':'||p_user_id::text,0));
 v_now:=pg_catalog.clock_timestamp();
 delete from portfolio_private.owner_email_codes where issued_at<v_now-interval '1 day';
 if exists(select 1 from portfolio_private.owner_email_codes where environment=p_environment and user_id=p_user_id and session_id=p_session_id and verified_at is not null and not invalidated) then return 'verified'; end if;
 if exists(select 1 from portfolio_private.owner_email_codes where environment=p_environment and user_id=p_user_id and issued_at>v_now-interval '60 seconds') or (select count(*) from portfolio_private.owner_email_codes where environment=p_environment and user_id=p_user_id and issued_at>v_now-interval '1 hour')>=5 then return 'limited'; end if;
 update portfolio_private.owner_email_codes set invalidated=true where environment=p_environment and user_id=p_user_id and session_id=p_session_id and not invalidated;
 insert into portfolio_private.owner_email_codes(challenge_id,environment,user_id,session_id,email,digest,issued_at,expires_at)
 values(p_challenge_id,p_environment,p_user_id,p_session_id,p_email,p_digest,v_now,v_now+interval '5 minutes');
 return 'send';
end; $$;
revoke all on function public.portfolio_owner_email_issue(text,uuid,uuid,text,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_email_issue(text,uuid,uuid,text,uuid,text) to service_role;

create function public.portfolio_owner_email_verify(p_environment text,p_user_id uuid,p_session_id uuid,p_email text,p_challenge_id uuid,p_digest text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_code portfolio_private.owner_email_codes%rowtype; v_now timestamptz;
begin
 if p_environment is null or p_environment not in ('preview','production') or p_user_id is null or p_session_id is null or p_challenge_id is null or p_email is null or p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('owner-email:'||p_environment||':'||p_user_id::text,0));
 v_now:=pg_catalog.clock_timestamp();
 select * into v_code from portfolio_private.owner_email_codes where challenge_id=p_challenge_id and environment=p_environment and user_id=p_user_id and session_id=p_session_id and email=p_email for update;
 if not found or v_code.invalidated or v_code.verified_at is not null or v_code.expires_at<=v_now or v_code.attempts>=5 then return false; end if;
 if v_code.digest<>p_digest then
  update portfolio_private.owner_email_codes set attempts=attempts+1 where challenge_id=p_challenge_id;
  return false;
 end if;
 update portfolio_private.owner_email_codes set verified_at=v_now,digest=repeat('0',64) where challenge_id=p_challenge_id;
 return true;
end; $$;
revoke all on function public.portfolio_owner_email_verify(text,uuid,uuid,text,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_email_verify(text,uuid,uuid,text,uuid,text) to service_role;
