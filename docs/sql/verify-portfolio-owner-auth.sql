-- Test fixture only; execute with the migration in a single rollback transaction.
-- Synthetic UUIDs, no password or actual account is created persistently.
insert into auth.users(id,email,email_confirmed_at,is_anonymous,created_at,updated_at)
values ('00000000-0000-4000-8000-000000000201','owner-qa@example.invalid',now(),false,now(),now()),
('00000000-0000-4000-8000-000000000202','other-qa@example.invalid',now(),false,now(),now()),
('00000000-0000-4000-8000-000000000203','banned-qa@example.invalid',now(),false,now(),now());
update auth.users set banned_until=now()+interval '1 hour' where id='00000000-0000-4000-8000-000000000203';
insert into auth.sessions(id,user_id,created_at,updated_at,aal,not_after)
values ('00000000-0000-4000-8000-000000000211','00000000-0000-4000-8000-000000000201',now(),now(),'aal1',now()+interval '1 hour'),
('00000000-0000-4000-8000-000000000212','00000000-0000-4000-8000-000000000202',now(),now(),'aal1',now()+interval '1 hour'),
('00000000-0000-4000-8000-000000000213','00000000-0000-4000-8000-000000000201',now()-interval '31 minutes',now(),'aal1',now()+interval '1 hour'),
('00000000-0000-4000-8000-000000000214','00000000-0000-4000-8000-000000000203',now(),now(),'aal1',now()+interval '1 hour'),
('00000000-0000-4000-8000-000000000215','00000000-0000-4000-8000-000000000201',now(),now(),'aal1',now()-interval '1 second'),
('00000000-0000-4000-8000-000000000216','00000000-0000-4000-8000-000000000201',now(),now(),'aal2',now()+interval '1 hour');
insert into portfolio_private.owner_accounts(environment,user_id,active)
values ('preview','00000000-0000-4000-8000-000000000201',true),
('preview','00000000-0000-4000-8000-000000000203',true);
do $qa$
begin
 if has_function_privilege('anon','public.portfolio_owner_session_allowed(text)','EXECUTE') then raise exception 'Anonymous session RPC'; end if;
 if has_function_privilege('authenticated','public.portfolio_owner_login_budget(text,text)','EXECUTE') then raise exception 'Untrusted rate limit RPC'; end if;
 if has_table_privilege('authenticated','portfolio_private.owner_accounts','INSERT') or has_table_privilege('authenticated','portfolio_private.owner_accounts','UPDATE') or has_table_privilege('authenticated','portfolio_private.owner_accounts','SELECT') or has_table_privilege('service_role','portfolio_private.owner_accounts','INSERT') then raise exception 'Untrusted membership permission'; end if;
 if has_schema_privilege('anon','portfolio_private','USAGE') then raise exception 'Anonymous schema access'; end if;
end $qa$;
set local role authenticated;
do $qa$
begin
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000201","role":"authenticated","session_id":"00000000-0000-4000-8000-000000000211","aal":"aal1"}',true);
 if not public.portfolio_owner_session_allowed('preview') then raise exception 'Approved owner denied'; end if;
 if public.portfolio_owner_session_allowed('production') then raise exception 'Environment isolation failed'; end if;
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000202","role":"authenticated","session_id":"00000000-0000-4000-8000-000000000212","aal":"aal1"}',true);
 if public.portfolio_owner_session_allowed('preview') then raise exception 'Non-owner accepted'; end if;
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000201","role":"authenticated","session_id":"00000000-0000-4000-8000-000000000212","aal":"aal1"}',true);
 if public.portfolio_owner_session_allowed('preview') then raise exception 'Wrong session owner accepted'; end if;
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000201","role":"authenticated","session_id":"00000000-0000-4000-8000-000000000213","aal":"aal1"}',true);
 if public.portfolio_owner_session_allowed('preview') then raise exception 'Old session accepted'; end if;
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000203","role":"authenticated","session_id":"00000000-0000-4000-8000-000000000214","aal":"aal1"}',true);
 if public.portfolio_owner_session_allowed('preview') then raise exception 'Banned owner accepted'; end if;
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000201","role":"authenticated","session_id":"00000000-0000-4000-8000-000000000215","aal":"aal1"}',true);
 if public.portfolio_owner_session_allowed('preview') then raise exception 'Expired session accepted'; end if;
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000201","role":"authenticated","session_id":"00000000-0000-4000-8000-000000000299","aal":"aal1"}',true);
 if public.portfolio_owner_session_allowed('preview') then raise exception 'Missing/revoked session accepted'; end if;
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000201","role":"authenticated","session_id":"malformed","aal":"aal1"}',true);
 if public.portfolio_owner_session_allowed('preview') then raise exception 'Malformed session accepted'; end if;
end $qa$;
reset role;
insert into auth.mfa_factors(id,user_id,factor_type,status,created_at,updated_at)
values ('00000000-0000-4000-8000-000000000221','00000000-0000-4000-8000-000000000201','totp','verified',now(),now());
set local role authenticated;
do $qa$
begin
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000201","role":"authenticated","session_id":"00000000-0000-4000-8000-000000000211","aal":"aal1"}',true);
 if public.portfolio_owner_session_allowed('preview') then raise exception 'MFA bypass'; end if;
 perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000201","role":"authenticated","session_id":"00000000-0000-4000-8000-000000000216","aal":"aal2"}',true);
 if not public.portfolio_owner_session_allowed('preview') then raise exception 'Verified MFA denied'; end if;
end $qa$;
reset role;
update portfolio_private.owner_accounts set active=false where user_id='00000000-0000-4000-8000-000000000201';
set local role authenticated;
do $qa$
begin
 if public.portfolio_owner_session_allowed('preview') then raise exception 'Disabled membership accepted'; end if;
end $qa$;
reset role;
set local role service_role;
do $qa$
declare i integer;
begin
 for i in 1..8 loop
  if not public.portfolio_owner_login_budget('preview',repeat('9',64)) then raise exception 'Budget rejected early'; end if;
 end loop;
 if public.portfolio_owner_login_budget('preview',repeat('9',64)) then raise exception 'IP limit failed'; end if;
 if not public.portfolio_owner_login_budget('production',repeat('9',64)) then raise exception 'Rate budget environment isolation failed'; end if;
end $qa$;
reset role;
select 'Owner authorization, permissions, expiry, session revocation, MFA enforcement and rate-limit tests passed' as result;
