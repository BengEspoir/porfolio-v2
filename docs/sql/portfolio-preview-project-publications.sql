-- Published snapshots are separate from drafts. Preview only.
create table portfolio_private.project_publications(
 environment text not null check(environment='preview'),
 slug text not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb not null check(jsonb_typeof(document)='object' and octet_length(document::text)<=60000),
 draft_revision integer not null check(draft_revision>0),
 publication_id uuid not null default gen_random_uuid(),
 published_at timestamptz not null default now(),
 primary key(environment,slug)
);
alter table portfolio_private.project_publications enable row level security;
revoke all on table portfolio_private.project_publications from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_private.project_publications to authenticated;
grant select on table portfolio_private.project_publications to service_role;
create policy owner_project_publications_read on portfolio_private.project_publications for select to authenticated using (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy owner_project_publications_insert on portfolio_private.project_publications for insert to authenticated with check (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy owner_project_publications_update on portfolio_private.project_publications for update to authenticated using (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified') with check (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy owner_project_publications_delete on portfolio_private.project_publications for delete to authenticated using (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified');
-- Application server may read snapshots, never drafts, for protected Preview pages.
create function public.portfolio_owner_project_publications(p_slug text default null)
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'document',document,'draftRevision',draft_revision,'publicationId',publication_id,'publishedAt',published_at) order by slug),'[]'::jsonb)
 from portfolio_private.project_publications where environment='preview' and (p_slug is null or slug=p_slug);
$$;
revoke all on function public.portfolio_owner_project_publications(text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_project_publications(text) to authenticated,service_role;

create function public.portfolio_owner_project_publish(p_slug text,p_revision integer,p_expected_publication uuid,p_document jsonb)
returns text language plpgsql security invoker set search_path='' as $$
declare v_draft portfolio_private.project_drafts%rowtype; v_publication uuid; v_ref jsonb;
begin
 if portfolio_private.owner_email_state('preview')->>'stage'<>'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 if p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_revision is null or p_revision<1 or p_document is null then return 'invalid'; end if;
 -- Same lock as the draft save routine; check the exact saved content.
 perform pg_catalog.pg_advisory_xact_lock(815203,17425);
 select * into v_draft from portfolio_private.project_drafts where environment='preview' and slug=p_slug for update;
 if not found or v_draft.archived or v_draft.revision<>p_revision or v_draft.document<>p_document then return 'conflict'; end if;
 select publication_id into v_publication from portfolio_private.project_publications where environment='preview' and slug=p_slug for update;
 if v_publication is distinct from p_expected_publication then return 'conflict'; end if;
 if v_publication is null and (select count(*) from portfolio_private.project_publications where environment='preview')>=100 then return 'limit'; end if;
 if jsonb_typeof(p_document->'media') is distinct from 'object' or jsonb_typeof(p_document->'media'->'gallery') is distinct from 'array' then return 'invalid'; end if;
 -- An uploaded reference must be an object in this exact project's private folder.
 for v_ref in select p_document->'media'->'desktop' union all select p_document->'media'->'mobile' union all select value from jsonb_array_elements(p_document->'media'->'gallery') loop
  if v_ref->>'source'='uploaded' and not exists(select 1 from storage.objects o where o.bucket_id='portfolio-draft-media' and o.name='preview/'||p_slug||'/'||(v_ref->>'name')) then return 'missing_media'; end if;
 end loop;
 insert into portfolio_private.project_publications(environment,slug,document,draft_revision)
 values('preview',p_slug,v_draft.document,v_draft.revision)
 on conflict(environment,slug) do update set document=excluded.document,draft_revision=excluded.draft_revision,publication_id=gen_random_uuid(),published_at=now();
 return 'published';
end; $$;
revoke all on function public.portfolio_owner_project_publish(text,integer,uuid,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_project_publish(text,integer,uuid,jsonb) to authenticated;

create function public.portfolio_owner_project_unpublish(p_slug text,p_expected_publication uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_count integer;
begin
 if portfolio_private.owner_email_state('preview')->>'stage'<>'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17425);
 delete from portfolio_private.project_publications where environment='preview' and slug=p_slug and publication_id=p_expected_publication;
 get diagnostics v_count=row_count;
 return v_count=1;
end; $$;
revoke all on function public.portfolio_owner_project_unpublish(text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_project_unpublish(text,uuid) to authenticated;
