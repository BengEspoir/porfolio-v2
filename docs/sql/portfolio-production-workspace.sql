-- Production workspace: additive, separate schema and private bucket.
-- Existing Preview tables, RPCs, identities, subscriptions and records are not changed.
-- Only the previously approved owner account may be approved for the production environment.
-- No credentials or private keys are read or copied. The user controls the application release flag.
create schema portfolio_live;
revoke all on schema portfolio_live from public,anon,authenticated,service_role;
grant usage on schema portfolio_live to authenticated,service_role;


-- Source: portfolio-owner-project-drafts; production-scoped adaptation.
-- Additive, Production-scoped drafts. No public read path or production publishing.
create table portfolio_live.project_drafts(
 environment text not null check(environment='production'),
 slug text not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb not null check(jsonb_typeof(document)='object' and octet_length(document::text)<=60000),
 revision integer not null default 1 check(revision>0),
 archived boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(environment,slug)
);
alter table portfolio_live.project_drafts enable row level security;
revoke all on table portfolio_live.project_drafts from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_live.project_drafts to authenticated;
create policy owner_project_drafts_select on portfolio_live.project_drafts for select to authenticated using (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy owner_project_drafts_insert on portfolio_live.project_drafts for insert to authenticated with check (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy owner_project_drafts_update on portfolio_live.project_drafts for update to authenticated using (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified') with check (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy owner_project_drafts_delete on portfolio_live.project_drafts for delete to authenticated using (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified');

create function public.portfolio_live_owner_project_drafts()
returns jsonb language plpgsql stable security invoker set search_path='' as $$
begin
 if portfolio_private.owner_email_state('production')->>'stage' is distinct from 'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('slug',slug,'document',document,'revision',revision,'archived',archived,'updatedAt',updated_at) order by slug) from portfolio_live.project_drafts where environment='production'),'[]'::jsonb);
end; $$;
revoke all on function public.portfolio_live_owner_project_drafts() from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_project_drafts() to authenticated;

create function public.portfolio_live_owner_project_save(p_slug text,p_document jsonb,p_revision integer,p_archived boolean)
returns text language plpgsql security invoker set search_path='' as $$
declare v_count integer;
begin
 if portfolio_private.owner_email_state('production')->>'stage' is distinct from 'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 if p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_document is null or jsonb_typeof(p_document)<>'object' or octet_length(p_document::text)>60000 or p_revision is null or p_revision<0 or p_archived is null then return 'invalid'; end if;
 -- Serialize creation to keep the small personal CMS bounded.
 perform pg_catalog.pg_advisory_xact_lock(815203,18425);
 if p_revision=0 then
  if (select count(*) from portfolio_live.project_drafts where environment='production')>=100 then return 'limit'; end if;
  insert into portfolio_live.project_drafts(environment,slug,document,archived) values('production',p_slug,p_document,p_archived) on conflict do nothing;
 else
  update portfolio_live.project_drafts set document=p_document,revision=revision+1,archived=p_archived,updated_at=now() where environment='production' and slug=p_slug and revision=p_revision;
 end if;
 get diagnostics v_count=row_count;
 return case when v_count=1 then 'saved' else 'conflict' end;
end; $$;
revoke all on function public.portfolio_live_owner_project_save(text,jsonb,integer,boolean) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_project_save(text,jsonb,integer,boolean) to authenticated;

create function public.portfolio_live_owner_project_remove(p_slug text,p_revision integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_count integer;
begin
 if portfolio_private.owner_email_state('production')->>'stage' is distinct from 'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 delete from portfolio_live.project_drafts where environment='production' and slug=p_slug and revision=p_revision;
 get diagnostics v_count=row_count;
 return v_count=1;
end; $$;
revoke all on function public.portfolio_live_owner_project_remove(text,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_project_remove(text,integer) to authenticated;


-- Source: portfolio-owner-project-media; production-scoped adaptation.
-- Private draft-only bucket; never expose unpublished artwork by public URLs.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('portfolio-live-media','portfolio-live-media',false,3145728,array['image/png','image/jpeg','image/webp']);
create policy portfolio_live_media_read on storage.objects for select to authenticated
using (bucket_id='portfolio-live-media' and name ~ '^production/[a-z0-9]+(-[a-z0-9]+)*/[0-9a-f-]{36}\.(png|jpg|webp)$'
and (select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy portfolio_live_media_insert on storage.objects for insert to authenticated
with check (bucket_id='portfolio-live-media' and name ~ '^production/[a-z0-9]+(-[a-z0-9]+)*/[0-9a-f-]{36}\.(png|jpg|webp)$'
and (select portfolio_private.owner_email_state('production')->>'stage')='verified'
and exists(select 1 from portfolio_live.project_drafts d where d.environment='production' and d.slug=split_part(name,'/',2) and not d.archived));
-- No update/delete policy: immutable uploads. Gallery removal only changes
-- draft references, keeping uploaded files recoverable until cleanup is designed.


-- Source: portfolio-preview-project-publications; production-scoped adaptation.
-- Published snapshots are separate from drafts. Production only.
create table portfolio_live.project_publications(
 environment text not null check(environment='production'),
 slug text not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb not null check(jsonb_typeof(document)='object' and octet_length(document::text)<=60000),
 draft_revision integer not null check(draft_revision>0),
 publication_id uuid not null default gen_random_uuid(),
 published_at timestamptz not null default now(),
 primary key(environment,slug)
);
alter table portfolio_live.project_publications enable row level security;
revoke all on table portfolio_live.project_publications from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_live.project_publications to authenticated;
grant select on table portfolio_live.project_publications to service_role;
create policy owner_project_publications_read on portfolio_live.project_publications for select to authenticated using (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy owner_project_publications_insert on portfolio_live.project_publications for insert to authenticated with check (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy owner_project_publications_update on portfolio_live.project_publications for update to authenticated using (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified') with check (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy owner_project_publications_delete on portfolio_live.project_publications for delete to authenticated using (environment='production' and (select portfolio_private.owner_email_state('production')->>'stage')='verified');
-- Application server may read snapshots, never drafts, for protected Production pages.
create function public.portfolio_live_owner_project_publications(p_slug text default null)
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'document',document,'draftRevision',draft_revision,'publicationId',publication_id,'publishedAt',published_at) order by slug),'[]'::jsonb)
 from portfolio_live.project_publications where environment='production' and (p_slug is null or slug=p_slug);
$$;
revoke all on function public.portfolio_live_owner_project_publications(text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_project_publications(text) to authenticated,service_role;

create function public.portfolio_live_owner_project_publish(p_slug text,p_revision integer,p_expected_publication uuid,p_document jsonb)
returns text language plpgsql security invoker set search_path='' as $$
declare v_draft portfolio_live.project_drafts%rowtype; v_publication uuid; v_ref jsonb;
begin
 if portfolio_private.owner_email_state('production')->>'stage' is distinct from 'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 if p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_revision is null or p_revision<1 or p_document is null then return 'invalid'; end if;
 -- Same lock as the draft save routine; check the exact saved content.
 perform pg_catalog.pg_advisory_xact_lock(815203,18425);
 select * into v_draft from portfolio_live.project_drafts where environment='production' and slug=p_slug for update;
 if not found or v_draft.archived or v_draft.revision<>p_revision or v_draft.document<>p_document then return 'conflict'; end if;
 select publication_id into v_publication from portfolio_live.project_publications where environment='production' and slug=p_slug for update;
 if v_publication is distinct from p_expected_publication then return 'conflict'; end if;
 if v_publication is null and (select count(*) from portfolio_live.project_publications where environment='production')>=100 then return 'limit'; end if;
 if jsonb_typeof(p_document->'media') is distinct from 'object' or jsonb_typeof(p_document->'media'->'gallery') is distinct from 'array' then return 'invalid'; end if;
 -- An uploaded reference must be an object in this exact project's private folder.
 for v_ref in select p_document->'media'->'desktop' union all select p_document->'media'->'mobile' union all select value from jsonb_array_elements(p_document->'media'->'gallery') loop
  if v_ref->>'source'='uploaded' and not exists(select 1 from storage.objects o where o.bucket_id='portfolio-live-media' and o.name='production/'||p_slug||'/'||(v_ref->>'name')) then return 'missing_media'; end if;
 end loop;
 insert into portfolio_live.project_publications(environment,slug,document,draft_revision)
 values('production',p_slug,v_draft.document,v_draft.revision)
 on conflict(environment,slug) do update set document=excluded.document,draft_revision=excluded.draft_revision,publication_id=gen_random_uuid(),published_at=now();
 return 'published';
end; $$;
revoke all on function public.portfolio_live_owner_project_publish(text,integer,uuid,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_project_publish(text,integer,uuid,jsonb) to authenticated;

create function public.portfolio_live_owner_project_unpublish(p_slug text,p_expected_publication uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_count integer;
begin
 if portfolio_private.owner_email_state('production')->>'stage' is distinct from 'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18425);
 delete from portfolio_live.project_publications where environment='production' and slug=p_slug and publication_id=p_expected_publication;
 get diagnostics v_count=row_count;
 return v_count=1;
end; $$;
revoke all on function public.portfolio_live_owner_project_unpublish(text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_project_unpublish(text,uuid) to authenticated;


-- Source: portfolio-owner-insights; production-scoped adaptation.
-- Separate editable drafts and published snapshots, Production only.
create function portfolio_live.valid_insight(p jsonb,p_publish boolean)
returns boolean language plpgsql immutable security invoker set search_path='' as $$
begin
 if p is null or jsonb_typeof(p)<>'object' or octet_length(p::text)>68000 then return false;end if;
 if jsonb_typeof(p->'title') is distinct from 'string' or length(btrim(p->>'title')) not between 1 and 160
 or jsonb_typeof(p->'category') is distinct from 'string' or length(p->>'category')>80
 or jsonb_typeof(p->'copy') is distinct from 'string' or length(p->>'copy')>600
 or coalesce(p->>'asset','') not in ('glass-insight','glass-design','glass-engineering')
 or jsonb_typeof(p->'featured') is distinct from 'boolean'
 or jsonb_typeof(p->'order') is distinct from 'number' or coalesce(p->>'order','') !~ '^[0-9]{1,4}$'
 or jsonb_typeof(p->'body') is distinct from 'array' then return false;end if;
 if (p->>'order')::integer>1000 or jsonb_array_length(p->'body') not between 1 and 40 then return false;end if;
 if exists(select 1 from jsonb_array_elements(p->'body') b where jsonb_typeof(b)<>'string' or length(b#>>'{}')>5000 or (p_publish and length(btrim(b#>>'{}'))=0)) then return false;end if;
 return not p_publish or (length(btrim(p->>'category'))>0 and length(btrim(p->>'copy'))>0);
end; $$;
revoke all on function portfolio_live.valid_insight(jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.valid_insight(jsonb,boolean) to authenticated,service_role;
create table portfolio_live.insight_drafts(
 slug text primary key check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb not null check(portfolio_live.valid_insight(document,false)),
 revision integer not null default 1 check(revision>0), archived boolean not null default false,updated_at timestamptz not null default now()
);
create table portfolio_live.insight_publications(
 slug text primary key check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb,hidden boolean not null default false,publication_id uuid not null default gen_random_uuid(),draft_revision integer,
 published_at timestamptz not null default now(),
 check((hidden and document is null and draft_revision is null) or (not hidden and portfolio_live.valid_insight(document,true) and draft_revision is not null and draft_revision>0))
);
alter table portfolio_live.insight_drafts enable row level security;
revoke all on table portfolio_live.insight_drafts from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_live.insight_drafts to authenticated;
create policy insight_drafts_select on portfolio_live.insight_drafts for select to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy insight_drafts_insert on portfolio_live.insight_drafts for insert to authenticated with check ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy insight_drafts_update on portfolio_live.insight_drafts for update to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified') with check ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy insight_drafts_delete on portfolio_live.insight_drafts for delete to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
alter table portfolio_live.insight_publications enable row level security;
revoke all on table portfolio_live.insight_publications from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_live.insight_publications to authenticated;
create policy insight_publications_select on portfolio_live.insight_publications for select to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy insight_publications_insert on portfolio_live.insight_publications for insert to authenticated with check ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy insight_publications_update on portfolio_live.insight_publications for update to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified') with check ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy insight_publications_delete on portfolio_live.insight_publications for delete to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
grant select on portfolio_live.insight_publications to service_role;
create function public.portfolio_live_owner_insight_publications()
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'document',document,'hidden',hidden,'publicationId',publication_id,'draftRevision',draft_revision) order by slug),'[]'::jsonb) from portfolio_live.insight_publications;
$$;
create function public.portfolio_live_owner_insight_drafts()
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'document',document,'revision',revision,'archived',archived) order by slug),'[]'::jsonb) from portfolio_live.insight_drafts;
$$;
create function public.portfolio_live_owner_insight_save(p_slug text,p_document jsonb,p_revision integer,p_archived boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if (select portfolio_private.owner_email_state('production')->>'stage') is distinct from 'verified' or p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_revision is null or p_revision<0 or p_archived is null or not portfolio_live.valid_insight(p_document,false) then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18427);
 if p_revision=0 then
 if (select count(*) from portfolio_live.insight_drafts)>=100 then return false;end if;
 insert into portfolio_live.insight_drafts(slug,document,archived) values(p_slug,p_document,p_archived) on conflict do nothing;
 else update portfolio_live.insight_drafts set document=p_document,archived=p_archived,revision=revision+1,updated_at=now() where slug=p_slug and revision=p_revision;end if;
 get diagnostics n=row_count;return n=1;
end; $$;
create function public.portfolio_live_owner_insight_remove(p_slug text,p_revision integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if (select portfolio_private.owner_email_state('production')->>'stage') is distinct from 'verified' then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18427);
 delete from portfolio_live.insight_drafts where slug=p_slug and revision=p_revision;
 get diagnostics n=row_count;return n=1;
end; $$;
create function public.portfolio_live_owner_insight_publish(p_slug text,p_revision integer,p_expected uuid,p_action text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_id uuid;d portfolio_live.insight_drafts%rowtype;n integer;
begin
 if (select portfolio_private.owner_email_state('production')->>'stage') is distinct from 'verified' or p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_action is null or p_action not in ('publish','withdraw','restore') then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18427);
 select publication_id into v_id from portfolio_live.insight_publications where slug=p_slug for update;
 if v_id is distinct from p_expected then return false;end if;
 if p_action='restore' then delete from portfolio_live.insight_publications where slug=p_slug;get diagnostics n=row_count;return n=1;end if;
 if v_id is null and (select count(*) from portfolio_live.insight_publications)>=100 then return false;end if;
 if p_action='publish' then
 select * into d from portfolio_live.insight_drafts where slug=p_slug and revision=p_revision and not archived for update;
 if not found or not portfolio_live.valid_insight(d.document,true) then return false;end if;
 insert into portfolio_live.insight_publications(slug,document,draft_revision,hidden) values(p_slug,d.document,d.revision,false)
 on conflict(slug) do update set document=excluded.document,draft_revision=excluded.draft_revision,hidden=false,publication_id=gen_random_uuid(),published_at=now();
 else
 insert into portfolio_live.insight_publications(slug,document,draft_revision,hidden) values(p_slug,null,null,true)
 on conflict(slug) do update set document=null,draft_revision=null,hidden=true,publication_id=gen_random_uuid(),published_at=now();
 end if;return true;
end; $$;
revoke all on function public.portfolio_live_owner_insight_publications() from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_insight_publications() to authenticated,service_role;
revoke all on function public.portfolio_live_owner_insight_drafts() from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_insight_drafts() to authenticated;
revoke all on function public.portfolio_live_owner_insight_save(text,jsonb,integer,boolean) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_insight_save(text,jsonb,integer,boolean) to authenticated;
revoke all on function public.portfolio_live_owner_insight_remove(text,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_insight_remove(text,integer) to authenticated;
revoke all on function public.portfolio_live_owner_insight_publish(text,integer,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_insight_publish(text,integer,uuid,text) to authenticated;


-- Source: portfolio-owner-testimonials; production-scoped adaptation.
-- Separate editable drafts and published snapshots, Production only.
create function portfolio_live.valid_testimonial(p jsonb,p_publish boolean)
returns boolean language plpgsql immutable security invoker set search_path='' as $$
begin
 if p is null or jsonb_typeof(p)<>'object' or octet_length(p::text)>12000 then return false;end if;
 if jsonb_typeof(p->'name') is distinct from 'string' or length(btrim(p->>'name')) not between 1 and 120
 or jsonb_typeof(p->'role') is distinct from 'string' or length(p->>'role')>180
 or jsonb_typeof(p->'quote') is distinct from 'string' or length(p->>'quote')>1800
 or jsonb_typeof(p->'portrait') is distinct from 'string' or p->>'portrait' not in ('','mentor-1','mentor-2','mentor-3','mentor-4')
 or jsonb_typeof(p->'paraphrased') is distinct from 'boolean'
 or jsonb_typeof(p->'permissionConfirmed') is distinct from 'boolean'
 or not (p ? 'rating') or (p->'rating'<>'null'::jsonb and (jsonb_typeof(p->'rating')<>'number' or coalesce(p->>'rating','') !~ '^[1-5]$'))
 or jsonb_typeof(p->'order') is distinct from 'number' or coalesce(p->>'order','') !~ '^[0-9]{1,4}$' then return false;end if;
 if (p->>'order')::integer>1000 then return false;end if;
 return not p_publish or (length(btrim(p->>'role'))>0 and length(btrim(p->>'quote'))>0 and p->'permissionConfirmed'='true'::jsonb);
end; $$;
revoke all on function portfolio_live.valid_testimonial(jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.valid_testimonial(jsonb,boolean) to authenticated,service_role;
create table portfolio_live.testimonial_drafts(
 slug text primary key check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb not null check(portfolio_live.valid_testimonial(document,false) and (document->>'portrait'='' or document->>'portrait'=slug)),
 revision integer not null default 1 check(revision>0), archived boolean not null default false,updated_at timestamptz not null default now()
);
create table portfolio_live.testimonial_publications(
 slug text primary key check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb,hidden boolean not null default false,publication_id uuid not null default gen_random_uuid(),draft_revision integer,
 published_at timestamptz not null default now(),
 check((hidden and document is null and draft_revision is null) or (not hidden and portfolio_live.valid_testimonial(document,true) and (document->>'portrait'='' or document->>'portrait'=slug) and draft_revision is not null and draft_revision>0))
);
alter table portfolio_live.testimonial_drafts enable row level security;
revoke all on table portfolio_live.testimonial_drafts from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_live.testimonial_drafts to authenticated;
create policy testimonial_drafts_select on portfolio_live.testimonial_drafts for select to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy testimonial_drafts_insert on portfolio_live.testimonial_drafts for insert to authenticated with check ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy testimonial_drafts_update on portfolio_live.testimonial_drafts for update to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified') with check ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy testimonial_drafts_delete on portfolio_live.testimonial_drafts for delete to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
alter table portfolio_live.testimonial_publications enable row level security;
revoke all on table portfolio_live.testimonial_publications from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_live.testimonial_publications to authenticated;
create policy testimonial_publications_select on portfolio_live.testimonial_publications for select to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy testimonial_publications_insert on portfolio_live.testimonial_publications for insert to authenticated with check ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy testimonial_publications_update on portfolio_live.testimonial_publications for update to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified') with check ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
create policy testimonial_publications_delete on portfolio_live.testimonial_publications for delete to authenticated using ((select portfolio_private.owner_email_state('production')->>'stage')='verified');
grant select on portfolio_live.testimonial_publications to service_role;
create function public.portfolio_live_owner_testimonial_publications()
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'document',document,'hidden',hidden,'publicationId',publication_id,'draftRevision',draft_revision) order by slug),'[]'::jsonb) from portfolio_live.testimonial_publications;
$$;
create function public.portfolio_live_owner_testimonial_drafts()
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'document',document,'revision',revision,'archived',archived) order by slug),'[]'::jsonb) from portfolio_live.testimonial_drafts;
$$;
create function public.portfolio_live_owner_testimonial_save(p_slug text,p_document jsonb,p_revision integer,p_archived boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if (select portfolio_private.owner_email_state('production')->>'stage') is distinct from 'verified' or p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_revision is null or p_revision<0 or p_archived is null or not portfolio_live.valid_testimonial(p_document,false) then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18429);
 if p_revision=0 then
 if (select count(*) from portfolio_live.testimonial_drafts)>=100 then return false;end if;
 insert into portfolio_live.testimonial_drafts(slug,document,archived) values(p_slug,p_document,p_archived) on conflict do nothing;
 else update portfolio_live.testimonial_drafts set document=p_document,archived=p_archived,revision=revision+1,updated_at=now() where slug=p_slug and revision=p_revision;end if;
 get diagnostics n=row_count;return n=1;
end; $$;
create function public.portfolio_live_owner_testimonial_remove(p_slug text,p_revision integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if (select portfolio_private.owner_email_state('production')->>'stage') is distinct from 'verified' then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18429);
 delete from portfolio_live.testimonial_drafts where slug=p_slug and revision=p_revision;
 get diagnostics n=row_count;return n=1;
end; $$;
create function public.portfolio_live_owner_testimonial_publish(p_slug text,p_revision integer,p_expected uuid,p_action text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_id uuid;d portfolio_live.testimonial_drafts%rowtype;n integer;
begin
 if (select portfolio_private.owner_email_state('production')->>'stage') is distinct from 'verified' or p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_action is null or p_action not in ('publish','withdraw','restore') then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18429);
 select publication_id into v_id from portfolio_live.testimonial_publications where slug=p_slug for update;
 if v_id is distinct from p_expected then return false;end if;
 if p_action='restore' then delete from portfolio_live.testimonial_publications where slug=p_slug;get diagnostics n=row_count;return n=1;end if;
 if v_id is null and (select count(*) from portfolio_live.testimonial_publications)>=100 then return false;end if;
 if p_action='publish' then
 select * into d from portfolio_live.testimonial_drafts where slug=p_slug and revision=p_revision and not archived for update;
 if not found or not portfolio_live.valid_testimonial(d.document,true) then return false;end if;
 insert into portfolio_live.testimonial_publications(slug,document,draft_revision,hidden) values(p_slug,d.document,d.revision,false)
 on conflict(slug) do update set document=excluded.document,draft_revision=excluded.draft_revision,hidden=false,publication_id=gen_random_uuid(),published_at=now();
 else
 insert into portfolio_live.testimonial_publications(slug,document,draft_revision,hidden) values(p_slug,null,null,true)
 on conflict(slug) do update set document=null,draft_revision=null,hidden=true,publication_id=gen_random_uuid(),published_at=now();
 end if;return true;
end; $$;
revoke all on function public.portfolio_live_owner_testimonial_publications() from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_testimonial_publications() to authenticated,service_role;
revoke all on function public.portfolio_live_owner_testimonial_drafts() from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_testimonial_drafts() to authenticated;
revoke all on function public.portfolio_live_owner_testimonial_save(text,jsonb,integer,boolean) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_testimonial_save(text,jsonb,integer,boolean) to authenticated;
revoke all on function public.portfolio_live_owner_testimonial_remove(text,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_testimonial_remove(text,integer) to authenticated;
revoke all on function public.portfolio_live_owner_testimonial_publish(text,integer,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_testimonial_publish(text,integer,uuid,text) to authenticated;


-- Source: portfolio-owner-inbox-preview; production-scoped adaptation.
create table portfolio_live.owner_inbox_demo(
 request_id uuid primary key, kind text not null check(kind in ('cv','message','contact','quote','consultation','hiring','access')),
 document jsonb not null check(jsonb_typeof(document)='object'),
 created_at timestamptz not null default now(),
 followup_status text not null default 'new' check(followup_status in ('new','in_progress','closed')),
 updated_at timestamptz not null default now()
);
alter table portfolio_live.owner_inbox_demo enable row level security;
revoke all on table portfolio_live.owner_inbox_demo from public,anon,authenticated,service_role;
create function portfolio_live.owner_inbox_list(p_mode text,p_limit integer,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_state jsonb:=portfolio_private.owner_email_state('production'); v_rows jsonb; v_total bigint;
begin
 if auth.uid() is null or v_state->>'stage' is distinct from 'verified' then raise exception 'Owner authorization required' using errcode='42501'; end if;
 if p_mode is null or p_mode<>'production' or p_limit is null or p_limit<1 or p_limit>50 or p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'Invalid inbox query' using errcode='22023'; end if;
 if p_mode='production' then
  if v_state->>'otpVerified' is distinct from 'true' then return jsonb_build_object('locked',true,'rows','[]'::jsonb,'total',0); end if;
  select count(*) into v_total from public.portfolio_submission_requests where environment='production';
  select coalesce(jsonb_agg(to_jsonb(r) order by r."createdAt" desc,r.id desc),'[]'::jsonb) into v_rows from (
   select request_id as id,kind,document,created_at as "createdAt",updated_at as "updatedAt",followup_status as status,notification_state as notification
   from public.portfolio_submission_requests where environment='production' order by created_at desc,request_id desc limit p_limit offset p_offset
  ) r;
 else
  select count(*) into v_total from portfolio_live.owner_inbox_demo;
  select coalesce(jsonb_agg(to_jsonb(r) order by r."createdAt" desc,r.id desc),'[]'::jsonb) into v_rows from (
   select request_id as id,kind,document,created_at as "createdAt",updated_at as "updatedAt",followup_status as status,'test'::text as notification
   from portfolio_live.owner_inbox_demo order by created_at desc,request_id desc limit p_limit offset p_offset
  ) r;
 end if;
 return jsonb_build_object('locked',false,'rows',v_rows,'total',v_total);
end; $$;
revoke all on function portfolio_live.owner_inbox_list(text,integer,integer) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_inbox_list(text,integer,integer) to authenticated;
create function public.portfolio_live_owner_inbox_list(p_mode text,p_limit integer,p_offset integer)
returns jsonb language sql stable security invoker set search_path='' as $$ select portfolio_live.owner_inbox_list(p_mode,p_limit,p_offset); $$;
revoke all on function public.portfolio_live_owner_inbox_list(text,integer,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_inbox_list(text,integer,integer) to authenticated;

create function portfolio_live.owner_inbox_update(p_mode text,p_id uuid,p_status text,p_expected_status text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_state jsonb:=portfolio_private.owner_email_state('production'); v_count integer;
begin
 if auth.uid() is null or v_state->>'stage' is distinct from 'verified' then raise exception 'Owner authorization required' using errcode='42501'; end if;
 if p_id is null or p_mode is null or p_mode<>'production' or p_status is null or p_status not in ('new','in_progress','closed') or p_expected_status is null or p_expected_status not in ('new','in_progress','closed') then return false; end if;
 if p_mode='production' then
  if v_state->>'otpVerified' is distinct from 'true' then return false; end if;
  update public.portfolio_submission_requests set followup_status=p_status,updated_at=now() where environment='production' and request_id=p_id and followup_status=p_expected_status;
 else
  update portfolio_live.owner_inbox_demo set followup_status=p_status,updated_at=now() where request_id=p_id and followup_status=p_expected_status;
 end if;
 get diagnostics v_count=row_count;
 return v_count=1;
end; $$;
revoke all on function portfolio_live.owner_inbox_update(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_inbox_update(text,uuid,text,text) to authenticated;
create function public.portfolio_live_owner_inbox_update(p_mode text,p_id uuid,p_status text,p_expected_status text)
returns boolean language sql security invoker set search_path='' as $$ select portfolio_live.owner_inbox_update(p_mode,p_id,p_status,p_expected_status); $$;
revoke all on function public.portfolio_live_owner_inbox_update(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_inbox_update(text,uuid,text,text) to authenticated;


-- Source: portfolio-owner-private-access; production-scoped adaptation.
create table portfolio_live.owner_access_decisions(
 mode text not null check(mode='production'),request_id uuid not null,
 decision text not null check(decision in ('approved','declined')),decided_at timestamptz not null default now(),
 primary key(mode,request_id)
);
create table portfolio_live.owner_demo_access_grants(
 grant_id uuid primary key default gen_random_uuid(),request_id uuid not null references portfolio_live.owner_inbox_demo(request_id),
 token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
 issued_at timestamptz not null default now(),expires_at timestamptz not null,revoked_at timestamptz,
 check(expires_at>issued_at and expires_at<=issued_at+interval '7 days')
);
alter table portfolio_live.owner_access_decisions enable row level security;
alter table portfolio_live.owner_demo_access_grants enable row level security;
revoke all on table portfolio_live.owner_access_decisions,portfolio_live.owner_demo_access_grants from public,anon,authenticated,service_role;

-- Returns false for a password-only session trying actual records.
create function portfolio_live.owner_access_allowed(p_mode text)
returns boolean language plpgsql stable security invoker set search_path='' as $$
declare v_state jsonb:=portfolio_private.owner_email_state('production');
begin
 return coalesce(auth.uid() is not null and v_state->>'stage'='verified' and p_mode='production' and v_state->>'otpVerified'='true',false);
end; $$;
revoke all on function portfolio_live.owner_access_allowed(text) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_access_allowed(text) to authenticated;

create function portfolio_live.owner_access_list(p_mode text,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_requests jsonb; v_room jsonb; v_count bigint;
begin
 if p_mode is null or p_mode<>'production' or p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'Invalid mode' using errcode='22023';end if;
 if not portfolio_live.owner_access_allowed(p_mode) then return jsonb_build_object('locked',true,'requests','[]'::jsonb,'room',null,'total',0);end if;
 if p_mode='demo' then
 select count(*) into v_count from portfolio_live.owner_inbox_demo where kind='access';
 select coalesce(jsonb_agg(to_jsonb(r) order by r."createdAt" desc),'[]'::jsonb) into v_requests from (
 select q.request_id as id,q.document,'agriculnet'::text as scope,q.created_at as "createdAt",coalesce(d.decision,'pending') as decision,
 coalesce((select jsonb_agg(jsonb_build_object('id',g.grant_id,'issuedAt',g.issued_at,'expiresAt',g.expires_at,'revokedAt',g.revoked_at) order by g.issued_at desc) from (select * from portfolio_live.owner_demo_access_grants x where x.request_id=q.request_id order by x.issued_at desc limit 30) g),'[]'::jsonb) as grants
 from portfolio_live.owner_inbox_demo q left join portfolio_live.owner_access_decisions d on d.mode='demo' and d.request_id=q.request_id where q.kind='access' order by q.created_at desc limit 25 offset p_offset
 )r;
 v_room:=jsonb_build_object('title','AgriculNet — fictional test room','published',true,'revision',0,'sections',jsonb_build_array(jsonb_build_object('title','Test evidence','copy','This is fictional content used to test the owner access workflow. No private project materials are included.')));
 else
 select count(*) into v_count from public.portfolio_submission_requests where environment='production' and kind='access' and document->>'scope'='agriculnet';
 select coalesce(jsonb_agg(to_jsonb(r) order by r."createdAt" desc),'[]'::jsonb) into v_requests from (
 select q.request_id as id,q.document,q.document->>'scope' as scope,q.created_at as "createdAt",coalesce(d.decision,'pending') as decision,
 coalesce((select jsonb_agg(jsonb_build_object('id',g.grant_id,'issuedAt',g.issued_at,'expiresAt',g.expires_at,'revokedAt',g.revoked_at) order by g.issued_at desc) from (select * from public.portfolio_reading_room_grants x where x.environment='production' and x.request_id=q.request_id and x.room_slug='agriculnet' order by x.issued_at desc limit 30) g),'[]'::jsonb) as grants
 from public.portfolio_submission_requests q left join portfolio_live.owner_access_decisions d on d.mode='production' and d.request_id=q.request_id where q.environment='production' and q.kind='access' and q.document->>'scope'='agriculnet' order by q.created_at desc limit 25 offset p_offset
 )r;
 select jsonb_build_object('title',title,'sections',sections,'published',published,'revision',owner_revision) into v_room from public.portfolio_reading_rooms where environment='production' and slug='agriculnet';
 end if;
 return jsonb_build_object('locked',false,'requests',v_requests,'room',v_room,'total',v_count);
end; $$;
create function portfolio_live.owner_access_decide(p_mode text,p_request uuid,p_decision text,p_expected text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_current text;
begin
 if not portfolio_live.owner_access_allowed(p_mode) or p_request is null or p_decision is null or p_decision not in ('approved','declined') or p_expected is null or p_expected not in ('pending','approved','declined') then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18426);
 if p_mode='demo' then
 if not exists(select 1 from portfolio_live.owner_inbox_demo where request_id=p_request and kind='access') then return false;end if;
 else
 if not exists(select 1 from public.portfolio_submission_requests where request_id=p_request and environment='production' and kind='access' and document->>'scope'='agriculnet') then return false;end if;
 end if;
 select decision into v_current from portfolio_live.owner_access_decisions where mode=p_mode and request_id=p_request;
 if coalesce(v_current,'pending')<>p_expected then return false;end if;
 insert into portfolio_live.owner_access_decisions(mode,request_id,decision) values(p_mode,p_request,p_decision)
 on conflict(mode,request_id) do update set decision=excluded.decision,decided_at=now();
 if p_decision='declined' then
 if p_mode='demo' then update portfolio_live.owner_demo_access_grants set revoked_at=now() where request_id=p_request and revoked_at is null;
 else update public.portfolio_reading_room_grants set revoked_at=now() where environment='production' and request_id=p_request and room_slug='agriculnet' and revoked_at is null;end if;
 end if;
 return true;
end; $$;
create function portfolio_live.owner_access_issue(p_mode text,p_request uuid,p_hours integer,p_digest text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_id uuid; v_expiry timestamptz;v_now timestamptz;
begin
 if not portfolio_live.owner_access_allowed(p_mode) or p_request is null or p_hours is null or p_hours not in (1,24,72,168) or p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then return null;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18426);
 if not exists(select 1 from portfolio_live.owner_access_decisions where mode=p_mode and request_id=p_request and decision='approved') then return null;end if;
 v_now:=pg_catalog.clock_timestamp();v_expiry:=v_now+make_interval(hours=>p_hours);
 if p_mode='demo' then
 if not exists(select 1 from portfolio_live.owner_inbox_demo where request_id=p_request and kind='access') or (select count(*) from portfolio_live.owner_demo_access_grants where request_id=p_request and issued_at>v_now-interval '1 hour')>=10 then return null;end if;
 update portfolio_live.owner_demo_access_grants set revoked_at=v_now where request_id=p_request and revoked_at is null;
 insert into portfolio_live.owner_demo_access_grants(request_id,token_hash,issued_at,expires_at) values(p_request,p_digest,v_now,v_expiry) returning grant_id into v_id;
 else
 if not exists(select 1 from public.portfolio_submission_requests where request_id=p_request and environment='production' and kind='access' and document->>'scope'='agriculnet') or not exists(select 1 from public.portfolio_reading_rooms where environment='production' and slug='agriculnet' and published) or (select count(*) from public.portfolio_reading_room_grants where environment='production' and request_id=p_request and issued_at>v_now-interval '1 hour')>=10 then return null;end if;
 update public.portfolio_reading_room_grants set revoked_at=v_now where environment='production' and room_slug='agriculnet' and request_id=p_request and revoked_at is null;
 insert into public.portfolio_reading_room_grants(request_id,environment,room_slug,token_hash,issued_at,expires_at) values(p_request,'production','agriculnet',p_digest,v_now,v_expiry) returning grant_id into v_id;
 end if;
 return jsonb_build_object('id',v_id,'expiresAt',v_expiry);
end; $$;
create function portfolio_live.owner_access_revoke(p_mode text,p_request uuid,p_grant uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_count integer;
begin
 if not portfolio_live.owner_access_allowed(p_mode) or p_request is null or p_grant is null then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18426);
 if p_mode='demo' then update portfolio_live.owner_demo_access_grants set revoked_at=now() where request_id=p_request and grant_id=p_grant and revoked_at is null;
 else update public.portfolio_reading_room_grants set revoked_at=now() where environment='production' and room_slug='agriculnet' and request_id=p_request and grant_id=p_grant and revoked_at is null;end if;
 get diagnostics v_count=row_count;return v_count=1;
end; $$;
create function portfolio_live.owner_access_room(p_title text,p_sections jsonb,p_published boolean,p_revision integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_count integer;
begin
 if not portfolio_live.owner_access_allowed('production') or p_title is null or length(btrim(p_title)) not between 1 and 150 or p_sections is null or jsonb_typeof(p_sections)<>'array' or p_published is null or p_revision is null or p_revision<0 then return false;end if;
 if jsonb_array_length(p_sections) not between 1 and 40 or octet_length(p_sections::text)>200000 or exists(select 1 from jsonb_array_elements(p_sections) s where jsonb_typeof(s)<>'object' or jsonb_typeof(s->'title') is distinct from 'string' or jsonb_typeof(s->'copy') is distinct from 'string' or length(btrim(s->>'title')) not between 1 and 150 or length(btrim(s->>'copy')) not between 1 and 10000) then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18426);
 if p_revision=0 then
 insert into public.portfolio_reading_rooms(environment,slug,title,sections,published) values('production','agriculnet',p_title,p_sections,p_published) on conflict do nothing;
 else
 update public.portfolio_reading_rooms set title=p_title,sections=p_sections,published=p_published,owner_revision=owner_revision+1 where environment='production' and slug='agriculnet' and owner_revision=p_revision;
 end if;
 get diagnostics v_count=row_count;
 if v_count=1 and not p_published then update public.portfolio_reading_room_grants set revoked_at=now() where environment='production' and room_slug='agriculnet' and revoked_at is null;end if;
 return v_count=1;
end; $$;
create function portfolio_live.owner_access_demo_check(p_request uuid,p_digest text)
returns boolean language plpgsql stable security definer set search_path='' as $$
begin
 if not portfolio_live.owner_access_allowed('demo') or p_request is null or p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then return false;end if;
 return exists(select 1 from portfolio_live.owner_demo_access_grants g join portfolio_live.owner_access_decisions d on d.mode='demo' and d.request_id=g.request_id where g.request_id=p_request and g.token_hash=p_digest and g.revoked_at is null and g.expires_at>now() and d.decision='approved');
end; $$;
revoke all on function portfolio_live.owner_access_list(text,integer) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_access_list(text,integer) to authenticated;
create function public.portfolio_live_owner_access_list(p_mode text,p_offset integer) returns jsonb language sql stable security invoker set search_path='' as $$ select portfolio_live.owner_access_list(p_mode,p_offset); $$;
revoke all on function public.portfolio_live_owner_access_list(text,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_access_list(text,integer) to authenticated;
revoke all on function portfolio_live.owner_access_decide(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_access_decide(text,uuid,text,text) to authenticated;
create function public.portfolio_live_owner_access_decision(p_mode text,p_request uuid,p_decision text,p_expected text) returns boolean language sql volatile security invoker set search_path='' as $$ select portfolio_live.owner_access_decide(p_mode,p_request,p_decision,p_expected); $$;
revoke all on function public.portfolio_live_owner_access_decision(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_access_decision(text,uuid,text,text) to authenticated;
revoke all on function portfolio_live.owner_access_issue(text,uuid,integer,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_access_issue(text,uuid,integer,text) to authenticated;
create function public.portfolio_live_owner_access_issue(p_mode text,p_request uuid,p_hours integer,p_digest text) returns jsonb language sql volatile security invoker set search_path='' as $$ select portfolio_live.owner_access_issue(p_mode,p_request,p_hours,p_digest); $$;
revoke all on function public.portfolio_live_owner_access_issue(text,uuid,integer,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_access_issue(text,uuid,integer,text) to authenticated;
revoke all on function portfolio_live.owner_access_revoke(text,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_access_revoke(text,uuid,uuid) to authenticated;
create function public.portfolio_live_owner_access_revoke(p_mode text,p_request uuid,p_grant uuid) returns boolean language sql volatile security invoker set search_path='' as $$ select portfolio_live.owner_access_revoke(p_mode,p_request,p_grant); $$;
revoke all on function public.portfolio_live_owner_access_revoke(text,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_access_revoke(text,uuid,uuid) to authenticated;
revoke all on function portfolio_live.owner_access_room(text,jsonb,boolean,integer) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_access_room(text,jsonb,boolean,integer) to authenticated;
create function public.portfolio_live_owner_access_room(p_title text,p_sections jsonb,p_published boolean,p_revision integer) returns boolean language sql volatile security invoker set search_path='' as $$ select portfolio_live.owner_access_room(p_title,p_sections,p_published,p_revision); $$;
revoke all on function public.portfolio_live_owner_access_room(text,jsonb,boolean,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_access_room(text,jsonb,boolean,integer) to authenticated;
revoke all on function portfolio_live.owner_access_demo_check(uuid,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_access_demo_check(uuid,text) to authenticated;
create function public.portfolio_live_owner_access_demo_check(p_request uuid,p_digest text) returns boolean language sql stable security invoker set search_path='' as $$ select portfolio_live.owner_access_demo_check(p_request,p_digest); $$;
revoke all on function public.portfolio_live_owner_access_demo_check(uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_access_demo_check(uuid,text) to authenticated;


-- Source: portfolio-owner-push; production-scoped adaptation.
-- Production-only Web Push: no visitor data in notifications, no public subscription.
create table portfolio_live.owner_push_key(
 environment text primary key check(environment='production'),
 public_key text not null check(public_key ~ '^[A-Za-z0-9_-]{87}$'),
 private_jwk jsonb not null check(jsonb_typeof(private_jwk)='object'),
 created_at timestamptz not null default now()
);
create table portfolio_live.owner_push_devices(
 id uuid primary key default gen_random_uuid(),user_id uuid not null,endpoint text not null unique check(length(endpoint)<=2048 and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com)/[^[:space:]?#]+$'),
 label text not null check(length(label) between 1 and 80),created_at timestamptz not null default now(),last_test_at timestamptz
);
create table portfolio_live.owner_push_events(request_id uuid primary key,claimed_at timestamptz not null default now());
alter table portfolio_live.owner_push_key enable row level security;
revoke all on table portfolio_live.owner_push_key from public,anon,authenticated,service_role;
alter table portfolio_live.owner_push_devices enable row level security;
revoke all on table portfolio_live.owner_push_devices from public,anon,authenticated,service_role;
alter table portfolio_live.owner_push_events enable row level security;
revoke all on table portfolio_live.owner_push_events from public,anon,authenticated,service_role;
grant select,insert on portfolio_live.owner_push_key to service_role;
grant delete on portfolio_live.owner_push_devices to service_role;
grant select(id) on portfolio_live.owner_push_devices to service_role;
create function public.portfolio_live_owner_push_key(p_public text,p_private jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare k portfolio_live.owner_push_key%rowtype;
begin
 select * into k from portfolio_live.owner_push_key where environment='production';
 if not found then
 if p_public is null or p_public !~ '^[A-Za-z0-9_-]{87}$' or p_private is null or jsonb_typeof(p_private)<>'object' or p_private->>'kty'<>'EC' or p_private->>'crv'<>'P-256' or coalesce(p_private->>'d','') !~ '^[A-Za-z0-9_-]{43}$' then return null;end if;
 insert into portfolio_live.owner_push_key(environment,public_key,private_jwk) values('production',p_public,p_private) on conflict do nothing;
 select * into k from portfolio_live.owner_push_key where environment='production';
 end if;
 return jsonb_build_object('publicKey',k.public_key,'privateJwk',k.private_jwk);
end; $$;
revoke all on function public.portfolio_live_owner_push_key(text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_push_key(text,jsonb) to service_role;

create function portfolio_live.owner_push_device(p_action text,p_id uuid,p_endpoint text,p_label text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_id uuid;v_endpoint text;v_rows jsonb;
begin
 if v_user is null or portfolio_private.owner_email_state('production')->>'stage' is distinct from 'verified' then return null;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,18428);
 if p_action='list' then
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'label',label,'createdAt',created_at,'endpoint',endpoint) order by created_at desc),'[]'::jsonb) into v_rows from portfolio_live.owner_push_devices where user_id=v_user;
 return v_rows;
 elsif p_action='subscribe' then
 if p_endpoint is null or length(p_endpoint)>2048 or p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com)/[^[:space:]?#]+$' or p_label is null or length(btrim(p_label)) not between 1 and 80 then return null;end if;
 select id into v_id from portfolio_live.owner_push_devices where user_id=v_user and endpoint=p_endpoint;
 if v_id is not null then return jsonb_build_object('id',v_id);end if;
 if (select count(*) from portfolio_live.owner_push_devices where user_id=v_user)>=5 then return null;end if;
 insert into portfolio_live.owner_push_devices(user_id,endpoint,label) values(v_user,p_endpoint,p_label) on conflict do nothing returning id into v_id;
 if v_id is null then return null;end if;return jsonb_build_object('id',v_id);
 elsif p_action='remove' then
 delete from portfolio_live.owner_push_devices where user_id=v_user and id=p_id returning id into v_id;
 if v_id is null then return null;end if;return jsonb_build_object('id',v_id);
 elsif p_action='test' then
 update portfolio_live.owner_push_devices set last_test_at=now() where user_id=v_user and id=p_id and (last_test_at is null or last_test_at<now()-interval '60 seconds') returning endpoint into v_endpoint;
 if v_endpoint is null then return null;end if;return jsonb_build_object('endpoint',v_endpoint);
 end if;return null;
end; $$;
revoke all on function portfolio_live.owner_push_device(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_push_device(text,uuid,text,text) to authenticated;
create function public.portfolio_live_owner_push_device(p_action text,p_id uuid,p_endpoint text,p_label text)
returns jsonb language sql security invoker set search_path='' as $$select portfolio_live.owner_push_device(p_action,p_id,p_endpoint,p_label);$$;
revoke all on function public.portfolio_live_owner_push_device(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_push_device(text,uuid,text,text) to authenticated;

-- Only the trusted application server may claim an accepted real Production request.
create function portfolio_live.owner_push_claim(p_request uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_rows jsonb;v_id uuid;
begin
 if p_request is null or not exists(select 1 from public.portfolio_submission_requests where request_id=p_request and environment='production' and notification_state='accepted') then return '[]'::jsonb;end if;
 insert into portfolio_live.owner_push_events(request_id) values(p_request) on conflict do nothing returning request_id into v_id;
 if v_id is null then return '[]'::jsonb;end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'endpoint',d.endpoint)),'[]'::jsonb) into v_rows
 from portfolio_live.owner_push_devices d join portfolio_private.owner_accounts a on a.user_id=d.user_id and a.environment='production' and a.active
 join auth.users u on u.id=d.user_id and u.email_confirmed_at is not null and lower(u.email)=a.otp_email and u.deleted_at is null and not coalesce(u.is_anonymous,true) and (u.banned_until is null or u.banned_until<=now());
 return v_rows;
end; $$;
revoke all on function portfolio_live.owner_push_claim(uuid) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_push_claim(uuid) to service_role;
create function public.portfolio_live_owner_push_claim(p_request uuid)
returns jsonb language sql security invoker set search_path='' as $$select portfolio_live.owner_push_claim(p_request);$$;
revoke all on function public.portfolio_live_owner_push_claim(uuid) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_push_claim(uuid) to service_role;
create function public.portfolio_live_owner_push_forget(p_id uuid)
returns void language sql security invoker set search_path='' as $$delete from portfolio_live.owner_push_devices where id=p_id;$$;
revoke all on function public.portfolio_live_owner_push_forget(uuid) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_push_forget(uuid) to service_role;


-- Source: portfolio-preview-analytics; production-scoped adaptation.
-- Privacy-minimized analytics, separate from submission records; Production only.
create table portfolio_live.analytics_start(id boolean primary key default true check(id),started_at timestamptz not null default now());
insert into portfolio_live.analytics_start default values;
create table portfolio_live.analytics_events(
 view_id uuid not null,visit_id uuid not null,
 kind text not null check(kind in ('view','engaged','LCP','INP','CLS','TTFB','FCP')),
 path text not null check(length(path)<=100 and path ~ '^(/|/(about|work|insights|process|contact|consultation|project-brief|request-cv|expertise)|/(work|insights)/[a-z0-9]+(-[a-z0-9]+)*)$'),
 source text not null check(source in ('direct','search','social','referral','internal')),
 device text not null check(device in ('mobile','tablet','desktop')),
 value double precision,
 recorded_at timestamptz not null default now(),
 primary key(view_id,kind),
 check((kind in ('view','engaged') and value is null) or (kind not in ('view','engaged') and value is not null and value>=0 and value<=case when kind='CLS' then 20 else 120000 end))
);
create index analytics_events_time_idx on portfolio_live.analytics_events(recorded_at);
create table portfolio_live.analytics_budget(bucket timestamptz not null,scope text not null,hits integer not null check(hits>0),primary key(bucket,scope));
alter table portfolio_live.analytics_start enable row level security;
alter table portfolio_live.analytics_events enable row level security;
alter table portfolio_live.analytics_budget enable row level security;
revoke all on table portfolio_live.analytics_start,portfolio_live.analytics_events,portfolio_live.analytics_budget from public,anon,authenticated,service_role;
grant select on portfolio_live.analytics_start to service_role;
grant select,insert,update,delete on portfolio_live.analytics_events,portfolio_live.analytics_budget to service_role;
create function public.portfolio_live_analytics_record(p_id uuid,p_visit uuid,p_kind text,p_path text,p_source text,p_device text,p_value double precision,p_budget text)
returns text language plpgsql security invoker set search_path='' as $$
declare t timestamptz:=clock_timestamp(); h timestamptz:=date_trunc('hour',t);d timestamptz:=date_trunc('day',t); n integer;v portfolio_live.analytics_events%rowtype;
begin
 if p_id is null or p_visit is null or p_kind is null or p_kind not in ('view','engaged','LCP','INP','CLS','TTFB','FCP') or p_path is null or length(p_path)>100 or p_path !~ '^(/|/(about|work|insights|process|contact|consultation|project-brief|request-cv|expertise)|/(work|insights)/[a-z0-9]+(-[a-z0-9]+)*)$' or p_source is null or p_source not in ('direct','search','social','referral','internal') or p_device is null or p_device not in ('mobile','tablet','desktop') or p_budget is null or p_budget !~ '^[0-9a-f]{64}$' then return 'invalid';end if;
 if p_kind in ('view','engaged') then if p_value is not null then return 'invalid';end if;
 elsif p_value is null or not(p_value>=0 and p_value<=case when p_kind='CLS' then 20 else 120000 end) then return 'invalid';end if;
 -- One global lock for the small Production workload; cap both write attempts and storage.
 perform pg_catalog.pg_advisory_xact_lock(815203,18430);
 insert into portfolio_live.analytics_budget(bucket,scope,hits) values(d,'global',1)
 on conflict(bucket,scope) do update set hits=portfolio_live.analytics_budget.hits+1 where portfolio_live.analytics_budget.hits<5000 returning hits into n;
 if n is null then return 'limited';end if;
 if n=1 then
 delete from portfolio_live.analytics_events where recorded_at<t-interval '90 days';
 delete from portfolio_live.analytics_budget where bucket<d-interval '2 days';
 end if;
 n:=null;
 insert into portfolio_live.analytics_budget(bucket,scope,hits) values(h,p_budget,1)
 on conflict(bucket,scope) do update set hits=portfolio_live.analytics_budget.hits+1 where portfolio_live.analytics_budget.hits<300 returning hits into n;
 if n is null then return 'limited';end if;
 if p_kind<>'view' then
 select * into v from portfolio_live.analytics_events where view_id=p_id and kind='view' and visit_id=p_visit and path=p_path and recorded_at>t-interval '1 day';
 if not found then return 'missing_view';end if;
 if p_kind='engaged' and t<v.recorded_at+interval '9 seconds' then return 'invalid';end if;
 p_source:=v.source;p_device:=v.device;
 else
 select * into v from portfolio_live.analytics_events where view_id=p_id and kind='view';
 if found then return 'duplicate';end if;
 end if;
 insert into portfolio_live.analytics_events(view_id,visit_id,kind,path,source,device,value,recorded_at) values(p_id,p_visit,p_kind,p_path,p_source,p_device,p_value,case when p_kind='view' then t else v.recorded_at end)
 on conflict(view_id,kind) do update set value=excluded.value where excluded.kind in ('LCP','INP','CLS','TTFB','FCP') and portfolio_live.analytics_events.visit_id=excluded.visit_id and portfolio_live.analytics_events.path=excluded.path;
 return 'recorded';
end; $$;
revoke all on function public.portfolio_live_analytics_record(uuid,uuid,text,text,text,text,double precision,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_analytics_record(uuid,uuid,text,text,text,text,double precision,text) to service_role;
create function portfolio_live.owner_analytics_report(p_days integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare start_at timestamptz; since_at timestamptz; end_day date:=(now() at time zone 'Africa/Douala')::date; start_day date;report jsonb;
begin
 if auth.uid() is null or portfolio_private.owner_email_state('production')->>'stage' is distinct from 'verified' then raise exception 'Owner authorization required' using errcode='42501';end if;
 if p_days is null or p_days not in (7,30,90) then raise exception 'Invalid period' using errcode='22023';end if;
 select started_at into start_at from portfolio_live.analytics_start where id;
 start_day:=end_day-(p_days-1);
 since_at:=greatest(start_at,start_day::timestamp at time zone 'Africa/Douala',now()-interval '90 days');
 with events as materialized(select * from portfolio_live.analytics_events where recorded_at>=since_at),
 views as materialized(select * from events where kind='view'),
 requests as materialized(select kind,created_at from public.portfolio_submission_requests where environment='production' and notification_state='accepted' and created_at>=since_at),
 first_views as (select distinct on(visit_id) visit_id,source,device from views order by visit_id,recorded_at,view_id),
 daily as (select day_date::date as date from generate_series(start_day::timestamp,end_day::timestamp,interval '1 day') as days(day_date)),
 daily_views as(select (recorded_at at time zone 'Africa/Douala')::date as day_date,count(*) views,count(distinct visit_id) visits from views group by 1),
 daily_requests as(select (created_at at time zone 'Africa/Douala')::date as day_date,count(*) accepted from requests group by 1),
 pages as(select v.path,count(*) views,count(e.view_id) engaged from views v left join events e on e.kind='engaged' and e.view_id=v.view_id group by v.path order by count(*) desc,v.path limit 100)
 select jsonb_build_object('since',since_at,'days',p_days,
 'views',(select count(*) from views),'visits',(select count(distinct visit_id) from views),'engaged',(select count(*) from events where kind='engaged'),'accepted',(select count(*) from requests),
 'daily',(select coalesce(jsonb_agg(jsonb_build_object('date',d.date,'views',coalesce(v.views,0),'visits',coalesce(v.visits,0),'accepted',coalesce(r.accepted,0)) order by d.date),'[]'::jsonb) from daily d left join daily_views v on v.day_date=d.date left join daily_requests r on r.day_date=d.date),
 'pages',(select coalesce(jsonb_agg(to_jsonb(p) order by p.views desc,p.path),'[]'::jsonb) from pages p),
 'sources',(select coalesce(jsonb_agg(to_jsonb(s) order by s.count desc,s.name),'[]'::jsonb) from(select source name,count(*) from first_views group by source)s),
 'devices',(select coalesce(jsonb_agg(to_jsonb(s) order by s.count desc,s.name),'[]'::jsonb) from(select device name,count(*) from first_views group by device)s),
 'requests',(select coalesce(jsonb_agg(to_jsonb(r) order by r.count desc,r.kind),'[]'::jsonb) from(select kind,count(*) from requests group by kind)r),
 'vitals',(select coalesce(jsonb_agg(to_jsonb(v) order by v.name),'[]'::jsonb) from(select kind name,count(*) samples,percentile_cont(0.75) within group(order by value) p75 from events where kind in ('LCP','INP','CLS','TTFB','FCP') group by kind)v))
 into report;
 return report;
end; $$;
revoke all on function portfolio_live.owner_analytics_report(integer) from public,anon,authenticated,service_role;
grant execute on function portfolio_live.owner_analytics_report(integer) to authenticated;
create function public.portfolio_live_owner_analytics_report(p_days integer)
returns jsonb language sql stable security invoker set search_path='' as $$select portfolio_live.owner_analytics_report(p_days);$$;
revoke all on function public.portfolio_live_owner_analytics_report(integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_live_owner_analytics_report(integer) to authenticated;


-- Production has no test fixtures. Empty compatibility tables above are never
-- accessible via live RPCs; all mode checks require production.
-- Require exactly the existing, approved and confirmed owner; never create an auth user.
do $owner$
begin
 if (select count(*) from portfolio_private.owner_accounts a join auth.users u on u.id=a.user_id
     where a.environment='preview' and a.active and a.otp_email is not null
       and lower(u.email)=a.otp_email and u.email_confirmed_at is not null
       and u.deleted_at is null and not coalesce(u.is_anonymous,true)
       and (u.banned_until is null or u.banned_until<=now()))<>1
    or exists(select 1 from portfolio_private.owner_accounts where environment='production') then
  raise exception 'Production membership requires a unique previously approved owner and no existing production membership';
 end if;
 insert into portfolio_private.owner_accounts(environment,user_id,active,otp_email)
 select 'production',a.user_id,true,a.otp_email
 from portfolio_private.owner_accounts a join auth.users u on u.id=a.user_id
 where a.environment='preview' and a.active and a.otp_email is not null
   and lower(u.email)=a.otp_email and u.email_confirmed_at is not null
   and u.deleted_at is null and not coalesce(u.is_anonymous,true)
   and (u.banned_until is null or u.banned_until<=now());
end $owner$;
