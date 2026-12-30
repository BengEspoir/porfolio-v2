-- Deliberately time-limited pause; never write synthetic OTP verification records.
alter table portfolio_private.owner_accounts add column otp_pause_until timestamptz;
alter table portfolio_private.owner_accounts add constraint owner_otp_pause_preview_only check(environment='preview' or otp_pause_until is null);
create or replace function portfolio_private.owner_email_state(p_environment text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_session uuid; v_email text; v_pause timestamptz; v_code portfolio_private.owner_email_codes%rowtype;
begin
 if v_user is null or p_environment is null or p_environment not in ('preview','production') then return '{"stage":"denied"}'; end if;
 if coalesce(auth.jwt()->>'session_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then return '{"stage":"denied"}'; end if;
 if not exists(select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt()->'amr')='array' then auth.jwt()->'amr' else '[]'::jsonb end) as m(value) where m.value->>'method'='password') then return '{"stage":"denied"}'; end if;
 v_session:=(auth.jwt()->>'session_id')::uuid;
 select a.otp_email,case when a.environment='preview' and a.otp_pause_until>now() then a.otp_pause_until else null end into v_email,v_pause from portfolio_private.owner_accounts a
 join auth.users u on u.id=a.user_id join auth.sessions s on s.id=v_session and s.user_id=u.id
 where a.environment=p_environment and a.user_id=v_user and a.active and a.otp_email is not null
 and lower(u.email)=a.otp_email and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,true)
 and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())
 and s.created_at>now()-interval '30 minutes' and (s.not_after is null or s.not_after>now());
 if not found then return '{"stage":"denied"}'; end if;
 select * into v_code from portfolio_private.owner_email_codes c where c.environment=p_environment and c.user_id=v_user and c.session_id=v_session and c.email=v_email and not c.invalidated order by c.issued_at desc,c.challenge_id desc limit 1;
 if found and v_code.verified_at is not null then return jsonb_build_object('stage','verified','userId',v_user,'sessionId',v_session,'email',v_email,'otpVerified',true,'pauseUntil',v_pause); end if;
 if v_pause is not null then return jsonb_build_object('stage','verified','userId',v_user,'sessionId',v_session,'email',v_email,'otpVerified',false,'pauseUntil',v_pause); end if;
 return jsonb_build_object('stage','challenge','userId',v_user,'sessionId',v_session,'email',v_email,'challengeId',case when v_code.expires_at>now() and v_code.attempts<5 then v_code.challenge_id else null end);
end; $$;
revoke all on function portfolio_private.owner_email_state(text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_email_state(text) to authenticated;

-- Real submissions remain inaccessible unless the actual session has verified an email OTP.
-- Synthetic records are separated from public submission/email delivery tables.
create table portfolio_private.owner_inbox_demo(
 request_id uuid primary key, kind text not null check(kind in ('cv','message','contact','quote','consultation','hiring','access')),
 document jsonb not null check(jsonb_typeof(document)='object'),
 created_at timestamptz not null default now(),
 followup_status text not null default 'new' check(followup_status in ('new','in_progress','closed')),
 updated_at timestamptz not null default now()
);
alter table portfolio_private.owner_inbox_demo enable row level security;
revoke all on table portfolio_private.owner_inbox_demo from public,anon,authenticated,service_role;
insert into portfolio_private.owner_inbox_demo(request_id,kind,document,created_at) values
('00000000-0000-4000-8000-000000000601','cv','{"name":"Sample recruiter","email":"recruiter@example.invalid","message":"This fictional request is for testing the CV workflow."}',now()-interval '15 minutes'),
('00000000-0000-4000-8000-000000000602','quote','{"name":"Sample client","email":"client@example.invalid","message":"Fictional brief: redesign a small business website."}',now()-interval '1 hour'),
('00000000-0000-4000-8000-000000000603','consultation','{"name":"Sample consultation","email":"consultation@example.invalid","message":"Fictional consultation inquiry; no booking exists."}',now()-interval '2 hours'),
('00000000-0000-4000-8000-000000000604','access','{"name":"Sample reviewer","email":"reviewer@example.invalid","message":"Fictional private case study access request; no grant exists."}',now()-interval '3 hours');
create function portfolio_private.owner_inbox_list(p_mode text,p_limit integer,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_state jsonb:=portfolio_private.owner_email_state('preview'); v_rows jsonb; v_total bigint;
begin
 if auth.uid() is null or v_state->>'stage' is distinct from 'verified' then raise exception 'Owner authorization required' using errcode='42501'; end if;
 if p_mode is null or p_mode not in ('demo','preview') or p_limit is null or p_limit<1 or p_limit>50 or p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'Invalid inbox query' using errcode='22023'; end if;
 if p_mode='preview' then
  if v_state->>'otpVerified' is distinct from 'true' then return jsonb_build_object('locked',true,'rows','[]'::jsonb,'total',0); end if;
  select count(*) into v_total from public.portfolio_submission_requests where environment='preview';
  select coalesce(jsonb_agg(to_jsonb(r) order by r."createdAt" desc,r.id desc),'[]'::jsonb) into v_rows from (
   select request_id as id,kind,document,created_at as "createdAt",updated_at as "updatedAt",followup_status as status,notification_state as notification
   from public.portfolio_submission_requests where environment='preview' order by created_at desc,request_id desc limit p_limit offset p_offset
  ) r;
 else
  select count(*) into v_total from portfolio_private.owner_inbox_demo;
  select coalesce(jsonb_agg(to_jsonb(r) order by r."createdAt" desc,r.id desc),'[]'::jsonb) into v_rows from (
   select request_id as id,kind,document,created_at as "createdAt",updated_at as "updatedAt",followup_status as status,'test'::text as notification
   from portfolio_private.owner_inbox_demo order by created_at desc,request_id desc limit p_limit offset p_offset
  ) r;
 end if;
 return jsonb_build_object('locked',false,'rows',v_rows,'total',v_total);
end; $$;
revoke all on function portfolio_private.owner_inbox_list(text,integer,integer) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_inbox_list(text,integer,integer) to authenticated;
create function public.portfolio_owner_inbox_list(p_mode text,p_limit integer,p_offset integer)
returns jsonb language sql stable security invoker set search_path='' as $$ select portfolio_private.owner_inbox_list(p_mode,p_limit,p_offset); $$;
revoke all on function public.portfolio_owner_inbox_list(text,integer,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_inbox_list(text,integer,integer) to authenticated;

create function portfolio_private.owner_inbox_update(p_mode text,p_id uuid,p_status text,p_expected_status text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_state jsonb:=portfolio_private.owner_email_state('preview'); v_count integer;
begin
 if auth.uid() is null or v_state->>'stage' is distinct from 'verified' then raise exception 'Owner authorization required' using errcode='42501'; end if;
 if p_id is null or p_mode is null or p_mode not in ('demo','preview') or p_status is null or p_status not in ('new','in_progress','closed') or p_expected_status is null or p_expected_status not in ('new','in_progress','closed') then return false; end if;
 if p_mode='preview' then
  if v_state->>'otpVerified' is distinct from 'true' then return false; end if;
  update public.portfolio_submission_requests set followup_status=p_status,updated_at=now() where environment='preview' and request_id=p_id and followup_status=p_expected_status;
 else
  update portfolio_private.owner_inbox_demo set followup_status=p_status,updated_at=now() where request_id=p_id and followup_status=p_expected_status;
 end if;
 get diagnostics v_count=row_count;
 return v_count=1;
end; $$;
revoke all on function portfolio_private.owner_inbox_update(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_inbox_update(text,uuid,text,text) to authenticated;
create function public.portfolio_owner_inbox_update(p_mode text,p_id uuid,p_status text,p_expected_status text)
returns boolean language sql security invoker set search_path='' as $$ select portfolio_private.owner_inbox_update(p_mode,p_id,p_status,p_expected_status); $$;
revoke all on function public.portfolio_owner_inbox_update(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_inbox_update(text,uuid,text,text) to authenticated;
