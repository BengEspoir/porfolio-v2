-- Read-only Phase 12 production preflight. No secrets, identities or content are returned.
-- Run after Phase 11 migrations. Every row must pass before staging.
with portfolio_tables as (
 select c.oid,n.nspname,c.relname,c.relrowsecurity
 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where c.relkind in ('r','p') and
 (n.nspname in ('portfolio_private','portfolio_live') or
  (n.nspname='public' and c.relname like 'portfolio_%'))
), portfolio_rpcs as (
 select p.oid,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname like 'portfolio_%'
), owner_scopes as (
 select environment,count(*) filter (where active and approved_at is not null and otp_email is not null) as approved,
 count(*) filter (where otp_pause_until is not null) as paused
 from portfolio_private.owner_accounts group by environment
), checks as (
 select 'expected workspace tables present' as check_name,
 (select count(*) from portfolio_tables where nspname='portfolio_live')>=15 and
 (select count(*) from portfolio_tables where nspname='portfolio_private')>=18 and
 (select count(*) from portfolio_tables where nspname='public')>=5 as passed
 union all select 'RLS on all portfolio tables',not exists(select 1 from portfolio_tables where not relrowsecurity)
 union all select 'no anonymous table privileges',not exists(select 1 from portfolio_tables where has_table_privilege('anon',oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'))
 union all select 'no anonymous private schema usage',not exists(select 1 from pg_namespace where nspname in ('portfolio_live','portfolio_private') and has_schema_privilege('anon',oid,'USAGE'))
 union all select 'no authenticated privileges on server-only tables',not exists(
 select 1 from portfolio_tables t where not exists (select 1 from pg_policies p where p.schemaname=t.nspname and p.tablename=t.relname)
 and has_table_privilege('authenticated',t.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'))
 union all select 'no anonymous portfolio RPC execution',exists(select 1 from portfolio_rpcs) and not exists(select 1 from portfolio_rpcs where has_function_privilege('anon',oid,'EXECUTE'))
 union all select 'service-only OTP issuance and verification', (select count(*) from portfolio_rpcs where proname in ('portfolio_owner_email_issue','portfolio_owner_email_verify','portfolio_owner_login_budget') and has_function_privilege('service_role',oid,'EXECUTE') and not has_function_privilege('authenticated',oid,'EXECUTE'))=3
 union all select 'legacy password-only and MFA RPCs retired', (select count(*) from portfolio_rpcs where proname in ('portfolio_owner_session_allowed','portfolio_owner_mfa_state') and not has_function_privilege('authenticated',oid,'EXECUTE') and not has_function_privilege('service_role',oid,'EXECUTE'))=2
 union all select 'one approved owner per environment', (select count(*) from owner_scopes where environment in ('preview','production') and approved=1)=2 and not exists(select 1 from owner_scopes where environment not in ('preview','production'))
 union all select 'no OTP bypass active',not exists(select 1 from owner_scopes where paused<>0)
 union all select 'both media buckets private and limited', (select count(*) from storage.buckets where id in ('portfolio-live-media','portfolio-draft-media') and not public and file_size_limit=3145728 and allowed_mime_types @> array['image/png','image/jpeg','image/webp']::text[] and cardinality(allowed_mime_types)=3)=2
)
select check_name,passed from checks order by check_name;
