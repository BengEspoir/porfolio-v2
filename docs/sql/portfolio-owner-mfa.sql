-- Additive MFA stage for the owner workspace. Existing public submissions unchanged.
alter table portfolio_private.owner_accounts add column mfa_enroll_until timestamptz, add column mfa_confirmed_at timestamptz;
-- A separate, explicit activation operation opens a short enrollment window for
-- the intended owner UUID. No password-only access to the new dashboard.
create function portfolio_private.owner_mfa_state(p_environment text)
returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare
 v_user uuid := auth.uid();
 v_session uuid;
 v_aal text := auth.jwt()->>'aal';
 v_session_aal text;
 v_until timestamptz;
 v_confirmed timestamptz;
 v_verified uuid[];
 v_pending uuid[];
begin
 if v_user is null or p_environment is null or p_environment not in ('preview','production') then return '{"stage":"denied"}'::jsonb; end if;
 if coalesce(auth.jwt()->>'session_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then return '{"stage":"denied"}'::jsonb; end if;
 v_session:=(auth.jwt()->>'session_id')::uuid;
 select a.mfa_enroll_until,a.mfa_confirmed_at,s.aal::text into v_until,v_confirmed,v_session_aal
 from portfolio_private.owner_accounts a
 join auth.users u on u.id=a.user_id
 join auth.sessions s on s.user_id=u.id and s.id=v_session
 where a.environment=p_environment and a.user_id=v_user and a.active
 and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,true)
 and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())
 and s.created_at>now()-interval '30 minutes' and (s.not_after is null or s.not_after>now())
 for update of a;
 if not found then return '{"stage":"denied"}'::jsonb; end if;
 select coalesce(array_agg(f.id order by f.created_at desc),'{}'::uuid[]) into v_verified
 from auth.mfa_factors f where f.user_id=v_user and f.factor_type::text='totp' and f.status::text='verified';
 if cardinality(v_verified)>0 then
  if v_aal='aal2' and v_session_aal='aal2' then
   if v_confirmed is null or v_until is not null then
    update portfolio_private.owner_accounts set mfa_confirmed_at=coalesce(mfa_confirmed_at,now()),mfa_enroll_until=null
    where environment=p_environment and user_id=v_user;
   end if;
   return '{"stage":"verified"}'::jsonb;
  end if;
  return jsonb_build_object('stage','challenge','factorIds',to_jsonb(v_verified));
 end if;
 -- Never silently reset an enrolled account or enroll over another verified factor.
 if v_confirmed is not null or v_until is null or v_until<=now() or exists(select 1 from auth.mfa_factors f where f.user_id=v_user and f.status::text='verified') then
  return '{"stage":"denied"}'::jsonb;
 end if;
 select coalesce(array_agg(f.id order by f.created_at desc),'{}'::uuid[]) into v_pending
 from auth.mfa_factors f where f.user_id=v_user and f.factor_type::text='totp' and f.status::text='unverified';
 return jsonb_build_object('stage','enroll','factorIds',to_jsonb(v_pending));
end;
$$;
revoke all on function portfolio_private.owner_mfa_state(text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_mfa_state(text) to authenticated;
create function public.portfolio_owner_mfa_state(p_environment text)
returns jsonb language sql volatile security invoker set search_path='' as $$
 select portfolio_private.owner_mfa_state(p_environment);
$$;
revoke all on function public.portfolio_owner_mfa_state(text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_mfa_state(text) to authenticated;
