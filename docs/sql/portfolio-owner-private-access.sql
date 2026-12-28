-- Owner access management, isolated to Preview. Demo mode has no public reader.
alter table public.portfolio_reading_room_grants add column grant_id uuid not null default gen_random_uuid();
create unique index portfolio_reading_room_grants_id_idx on public.portfolio_reading_room_grants(grant_id);
alter table public.portfolio_reading_rooms add column owner_revision integer not null default 1 check(owner_revision>0);
create table portfolio_private.owner_access_decisions(
 mode text not null check(mode in ('demo','preview')),request_id uuid not null,
 decision text not null check(decision in ('approved','declined')),decided_at timestamptz not null default now(),
 primary key(mode,request_id)
);
create table portfolio_private.owner_demo_access_grants(
 grant_id uuid primary key default gen_random_uuid(),request_id uuid not null references portfolio_private.owner_inbox_demo(request_id),
 token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
 issued_at timestamptz not null default now(),expires_at timestamptz not null,revoked_at timestamptz,
 check(expires_at>issued_at and expires_at<=issued_at+interval '7 days')
);
alter table portfolio_private.owner_access_decisions enable row level security;
alter table portfolio_private.owner_demo_access_grants enable row level security;
revoke all on table portfolio_private.owner_access_decisions,portfolio_private.owner_demo_access_grants from public,anon,authenticated,service_role;

-- Returns false for a password-only session trying actual records.
create function portfolio_private.owner_access_allowed(p_mode text)
returns boolean language plpgsql stable security invoker set search_path='' as $$
declare v_state jsonb:=portfolio_private.owner_email_state('preview');
begin
 return coalesce(auth.uid() is not null and v_state->>'stage'='verified' and (p_mode='demo' or (p_mode='preview' and v_state->>'otpVerified'='true')),false);
end; $$;
revoke all on function portfolio_private.owner_access_allowed(text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_access_allowed(text) to authenticated;

create function portfolio_private.owner_access_list(p_mode text,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_requests jsonb; v_room jsonb; v_count bigint;
begin
 if p_mode is null or p_mode not in ('demo','preview') or p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'Invalid mode' using errcode='22023';end if;
 if not portfolio_private.owner_access_allowed(p_mode) then return jsonb_build_object('locked',true,'requests','[]'::jsonb,'room',null,'total',0);end if;
 if p_mode='demo' then
 select count(*) into v_count from portfolio_private.owner_inbox_demo where kind='access';
 select coalesce(jsonb_agg(to_jsonb(r) order by r."createdAt" desc),'[]'::jsonb) into v_requests from (
 select q.request_id as id,q.document,'agriculnet'::text as scope,q.created_at as "createdAt",coalesce(d.decision,'pending') as decision,
 coalesce((select jsonb_agg(jsonb_build_object('id',g.grant_id,'issuedAt',g.issued_at,'expiresAt',g.expires_at,'revokedAt',g.revoked_at) order by g.issued_at desc) from (select * from portfolio_private.owner_demo_access_grants x where x.request_id=q.request_id order by x.issued_at desc limit 30) g),'[]'::jsonb) as grants
 from portfolio_private.owner_inbox_demo q left join portfolio_private.owner_access_decisions d on d.mode='demo' and d.request_id=q.request_id where q.kind='access' order by q.created_at desc limit 25 offset p_offset
 )r;
 v_room:=jsonb_build_object('title','AgriculNet — fictional test room','published',true,'revision',0,'sections',jsonb_build_array(jsonb_build_object('title','Test evidence','copy','This is fictional content used to test the owner access workflow. No private project materials are included.')));
 else
 select count(*) into v_count from public.portfolio_submission_requests where environment='preview' and kind='access' and document->>'scope'='agriculnet';
 select coalesce(jsonb_agg(to_jsonb(r) order by r."createdAt" desc),'[]'::jsonb) into v_requests from (
 select q.request_id as id,q.document,q.document->>'scope' as scope,q.created_at as "createdAt",coalesce(d.decision,'pending') as decision,
 coalesce((select jsonb_agg(jsonb_build_object('id',g.grant_id,'issuedAt',g.issued_at,'expiresAt',g.expires_at,'revokedAt',g.revoked_at) order by g.issued_at desc) from (select * from public.portfolio_reading_room_grants x where x.environment='preview' and x.request_id=q.request_id and x.room_slug='agriculnet' order by x.issued_at desc limit 30) g),'[]'::jsonb) as grants
 from public.portfolio_submission_requests q left join portfolio_private.owner_access_decisions d on d.mode='preview' and d.request_id=q.request_id where q.environment='preview' and q.kind='access' and q.document->>'scope'='agriculnet' order by q.created_at desc limit 25 offset p_offset
 )r;
 select jsonb_build_object('title',title,'sections',sections,'published',published,'revision',owner_revision) into v_room from public.portfolio_reading_rooms where environment='preview' and slug='agriculnet';
 end if;
 return jsonb_build_object('locked',false,'requests',v_requests,'room',v_room,'total',v_count);
end; $$;
create function portfolio_private.owner_access_decide(p_mode text,p_request uuid,p_decision text,p_expected text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_current text;
begin
 if not portfolio_private.owner_access_allowed(p_mode) or p_request is null or p_decision is null or p_decision not in ('approved','declined') or p_expected is null or p_expected not in ('pending','approved','declined') then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17426);
 if p_mode='demo' then
 if not exists(select 1 from portfolio_private.owner_inbox_demo where request_id=p_request and kind='access') then return false;end if;
 else
 if not exists(select 1 from public.portfolio_submission_requests where request_id=p_request and environment='preview' and kind='access' and document->>'scope'='agriculnet') then return false;end if;
 end if;
 select decision into v_current from portfolio_private.owner_access_decisions where mode=p_mode and request_id=p_request;
 if coalesce(v_current,'pending')<>p_expected then return false;end if;
 insert into portfolio_private.owner_access_decisions(mode,request_id,decision) values(p_mode,p_request,p_decision)
 on conflict(mode,request_id) do update set decision=excluded.decision,decided_at=now();
 if p_decision='declined' then
 if p_mode='demo' then update portfolio_private.owner_demo_access_grants set revoked_at=now() where request_id=p_request and revoked_at is null;
 else update public.portfolio_reading_room_grants set revoked_at=now() where environment='preview' and request_id=p_request and room_slug='agriculnet' and revoked_at is null;end if;
 end if;
 return true;
end; $$;
create function portfolio_private.owner_access_issue(p_mode text,p_request uuid,p_hours integer,p_digest text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_id uuid; v_expiry timestamptz;v_now timestamptz;
begin
 if not portfolio_private.owner_access_allowed(p_mode) or p_request is null or p_hours is null or p_hours not in (1,24,72,168) or p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then return null;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17426);
 if not exists(select 1 from portfolio_private.owner_access_decisions where mode=p_mode and request_id=p_request and decision='approved') then return null;end if;
 v_now:=pg_catalog.clock_timestamp();v_expiry:=v_now+make_interval(hours=>p_hours);
 if p_mode='demo' then
 if not exists(select 1 from portfolio_private.owner_inbox_demo where request_id=p_request and kind='access') or (select count(*) from portfolio_private.owner_demo_access_grants where request_id=p_request and issued_at>v_now-interval '1 hour')>=10 then return null;end if;
 update portfolio_private.owner_demo_access_grants set revoked_at=v_now where request_id=p_request and revoked_at is null;
 insert into portfolio_private.owner_demo_access_grants(request_id,token_hash,issued_at,expires_at) values(p_request,p_digest,v_now,v_expiry) returning grant_id into v_id;
 else
 if not exists(select 1 from public.portfolio_submission_requests where request_id=p_request and environment='preview' and kind='access' and document->>'scope'='agriculnet') or not exists(select 1 from public.portfolio_reading_rooms where environment='preview' and slug='agriculnet' and published) or (select count(*) from public.portfolio_reading_room_grants where environment='preview' and request_id=p_request and issued_at>v_now-interval '1 hour')>=10 then return null;end if;
 update public.portfolio_reading_room_grants set revoked_at=v_now where environment='preview' and room_slug='agriculnet' and request_id=p_request and revoked_at is null;
 insert into public.portfolio_reading_room_grants(request_id,environment,room_slug,token_hash,issued_at,expires_at) values(p_request,'preview','agriculnet',p_digest,v_now,v_expiry) returning grant_id into v_id;
 end if;
 return jsonb_build_object('id',v_id,'expiresAt',v_expiry);
end; $$;
create function portfolio_private.owner_access_revoke(p_mode text,p_request uuid,p_grant uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_count integer;
begin
 if not portfolio_private.owner_access_allowed(p_mode) or p_request is null or p_grant is null then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17426);
 if p_mode='demo' then update portfolio_private.owner_demo_access_grants set revoked_at=now() where request_id=p_request and grant_id=p_grant and revoked_at is null;
 else update public.portfolio_reading_room_grants set revoked_at=now() where environment='preview' and room_slug='agriculnet' and request_id=p_request and grant_id=p_grant and revoked_at is null;end if;
 get diagnostics v_count=row_count;return v_count=1;
end; $$;
create function portfolio_private.owner_access_room(p_title text,p_sections jsonb,p_published boolean,p_revision integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_count integer;
begin
 if not portfolio_private.owner_access_allowed('preview') or p_title is null or length(btrim(p_title)) not between 1 and 150 or p_sections is null or jsonb_typeof(p_sections)<>'array' or p_published is null or p_revision is null or p_revision<0 then return false;end if;
 if jsonb_array_length(p_sections) not between 1 and 40 or octet_length(p_sections::text)>200000 or exists(select 1 from jsonb_array_elements(p_sections) s where jsonb_typeof(s)<>'object' or jsonb_typeof(s->'title') is distinct from 'string' or jsonb_typeof(s->'copy') is distinct from 'string' or length(btrim(s->>'title')) not between 1 and 150 or length(btrim(s->>'copy')) not between 1 and 10000) then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17426);
 if p_revision=0 then
 insert into public.portfolio_reading_rooms(environment,slug,title,sections,published) values('preview','agriculnet',p_title,p_sections,p_published) on conflict do nothing;
 else
 update public.portfolio_reading_rooms set title=p_title,sections=p_sections,published=p_published,owner_revision=owner_revision+1 where environment='preview' and slug='agriculnet' and owner_revision=p_revision;
 end if;
 get diagnostics v_count=row_count;
 if v_count=1 and not p_published then update public.portfolio_reading_room_grants set revoked_at=now() where environment='preview' and room_slug='agriculnet' and revoked_at is null;end if;
 return v_count=1;
end; $$;
create function portfolio_private.owner_access_demo_check(p_request uuid,p_digest text)
returns boolean language plpgsql stable security definer set search_path='' as $$
begin
 if not portfolio_private.owner_access_allowed('demo') or p_request is null or p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then return false;end if;
 return exists(select 1 from portfolio_private.owner_demo_access_grants g join portfolio_private.owner_access_decisions d on d.mode='demo' and d.request_id=g.request_id where g.request_id=p_request and g.token_hash=p_digest and g.revoked_at is null and g.expires_at>now() and d.decision='approved');
end; $$;
revoke all on function portfolio_private.owner_access_list(text,integer) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_access_list(text,integer) to authenticated;
create function public.portfolio_owner_access_list(p_mode text,p_offset integer) returns jsonb language sql stable security invoker set search_path='' as $$ select portfolio_private.owner_access_list(p_mode,p_offset); $$;
revoke all on function public.portfolio_owner_access_list(text,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_access_list(text,integer) to authenticated;
revoke all on function portfolio_private.owner_access_decide(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_access_decide(text,uuid,text,text) to authenticated;
create function public.portfolio_owner_access_decision(p_mode text,p_request uuid,p_decision text,p_expected text) returns boolean language sql volatile security invoker set search_path='' as $$ select portfolio_private.owner_access_decide(p_mode,p_request,p_decision,p_expected); $$;
revoke all on function public.portfolio_owner_access_decision(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_access_decision(text,uuid,text,text) to authenticated;
revoke all on function portfolio_private.owner_access_issue(text,uuid,integer,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_access_issue(text,uuid,integer,text) to authenticated;
create function public.portfolio_owner_access_issue(p_mode text,p_request uuid,p_hours integer,p_digest text) returns jsonb language sql volatile security invoker set search_path='' as $$ select portfolio_private.owner_access_issue(p_mode,p_request,p_hours,p_digest); $$;
revoke all on function public.portfolio_owner_access_issue(text,uuid,integer,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_access_issue(text,uuid,integer,text) to authenticated;
revoke all on function portfolio_private.owner_access_revoke(text,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_access_revoke(text,uuid,uuid) to authenticated;
create function public.portfolio_owner_access_revoke(p_mode text,p_request uuid,p_grant uuid) returns boolean language sql volatile security invoker set search_path='' as $$ select portfolio_private.owner_access_revoke(p_mode,p_request,p_grant); $$;
revoke all on function public.portfolio_owner_access_revoke(text,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_access_revoke(text,uuid,uuid) to authenticated;
revoke all on function portfolio_private.owner_access_room(text,jsonb,boolean,integer) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_access_room(text,jsonb,boolean,integer) to authenticated;
create function public.portfolio_owner_access_room(p_title text,p_sections jsonb,p_published boolean,p_revision integer) returns boolean language sql volatile security invoker set search_path='' as $$ select portfolio_private.owner_access_room(p_title,p_sections,p_published,p_revision); $$;
revoke all on function public.portfolio_owner_access_room(text,jsonb,boolean,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_access_room(text,jsonb,boolean,integer) to authenticated;
revoke all on function portfolio_private.owner_access_demo_check(uuid,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_access_demo_check(uuid,text) to authenticated;
create function public.portfolio_owner_access_demo_check(p_request uuid,p_digest text) returns boolean language sql stable security invoker set search_path='' as $$ select portfolio_private.owner_access_demo_check(p_request,p_digest); $$;
revoke all on function public.portfolio_owner_access_demo_check(uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_access_demo_check(uuid,text) to authenticated;
