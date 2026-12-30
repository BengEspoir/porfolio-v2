-- Final security: all owner sessions require actual email verification.
-- No auth users, passwords, factors, refresh tokens or existing content are changed.
update portfolio_private.owner_accounts set otp_pause_until=null where otp_pause_until is not null;
alter table portfolio_private.owner_accounts add constraint owner_email_verification_required check(otp_pause_until is null);
create or replace function portfolio_private.owner_email_state(p_environment text)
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
 if found and v_code.verified_at is not null then return jsonb_build_object('stage','verified','userId',v_user,'sessionId',v_session,'email',v_email,'otpVerified',true,'pauseUntil',null); end if;
 return jsonb_build_object('stage','challenge','userId',v_user,'sessionId',v_session,'email',v_email,'challengeId',case when v_code.expires_at>now() and v_code.attempts<5 then v_code.challenge_id else null end);
end; $$;

-- These legacy authorization paths are not referenced by current application/RLS.
-- Deny even if an obsolete deployment invokes them; keep signatures for safe rollback of code.
create or replace function portfolio_private.owner_session_allowed(p_environment text)
returns boolean language sql stable security invoker set search_path='' as $$ select false; $$;
create or replace function portfolio_private.owner_mfa_state(p_environment text)
returns jsonb language sql volatile security invoker set search_path='' as $$ select '{"stage":"denied"}'::jsonb; $$;
revoke all on function portfolio_private.owner_session_allowed(text),portfolio_private.owner_mfa_state(text),public.portfolio_owner_session_allowed(text),public.portfolio_owner_mfa_state(text) from public,anon,authenticated,service_role;
-- Current email verification remains accessible solely to the signed-in user.
revoke all on function portfolio_private.owner_email_state(text),public.portfolio_owner_email_state(text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_email_state(text),public.portfolio_owner_email_state(text) to authenticated;
