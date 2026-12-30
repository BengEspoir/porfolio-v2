-- Separate editable drafts and published snapshots, Preview only.
create function portfolio_private.valid_testimonial(p jsonb,p_publish boolean)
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
revoke all on function portfolio_private.valid_testimonial(jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.valid_testimonial(jsonb,boolean) to authenticated,service_role;
create table portfolio_private.testimonial_drafts(
 slug text primary key check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb not null check(portfolio_private.valid_testimonial(document,false) and (document->>'portrait'='' or document->>'portrait'=slug)),
 revision integer not null default 1 check(revision>0), archived boolean not null default false,updated_at timestamptz not null default now()
);
create table portfolio_private.testimonial_publications(
 slug text primary key check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb,hidden boolean not null default false,publication_id uuid not null default gen_random_uuid(),draft_revision integer,
 published_at timestamptz not null default now(),
 check((hidden and document is null and draft_revision is null) or (not hidden and portfolio_private.valid_testimonial(document,true) and (document->>'portrait'='' or document->>'portrait'=slug) and draft_revision is not null and draft_revision>0))
);
alter table portfolio_private.testimonial_drafts enable row level security;
revoke all on table portfolio_private.testimonial_drafts from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_private.testimonial_drafts to authenticated;
create policy testimonial_drafts_select on portfolio_private.testimonial_drafts for select to authenticated using ((select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy testimonial_drafts_insert on portfolio_private.testimonial_drafts for insert to authenticated with check ((select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy testimonial_drafts_update on portfolio_private.testimonial_drafts for update to authenticated using ((select portfolio_private.owner_email_state('preview')->>'stage')='verified') with check ((select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy testimonial_drafts_delete on portfolio_private.testimonial_drafts for delete to authenticated using ((select portfolio_private.owner_email_state('preview')->>'stage')='verified');
alter table portfolio_private.testimonial_publications enable row level security;
revoke all on table portfolio_private.testimonial_publications from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_private.testimonial_publications to authenticated;
create policy testimonial_publications_select on portfolio_private.testimonial_publications for select to authenticated using ((select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy testimonial_publications_insert on portfolio_private.testimonial_publications for insert to authenticated with check ((select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy testimonial_publications_update on portfolio_private.testimonial_publications for update to authenticated using ((select portfolio_private.owner_email_state('preview')->>'stage')='verified') with check ((select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy testimonial_publications_delete on portfolio_private.testimonial_publications for delete to authenticated using ((select portfolio_private.owner_email_state('preview')->>'stage')='verified');
grant select on portfolio_private.testimonial_publications to service_role;
create function public.portfolio_owner_testimonial_publications()
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'document',document,'hidden',hidden,'publicationId',publication_id,'draftRevision',draft_revision) order by slug),'[]'::jsonb) from portfolio_private.testimonial_publications;
$$;
create function public.portfolio_owner_testimonial_drafts()
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'document',document,'revision',revision,'archived',archived) order by slug),'[]'::jsonb) from portfolio_private.testimonial_drafts;
$$;
create function public.portfolio_owner_testimonial_save(p_slug text,p_document jsonb,p_revision integer,p_archived boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if (select portfolio_private.owner_email_state('preview')->>'stage') is distinct from 'verified' or p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_revision is null or p_revision<0 or p_archived is null or not portfolio_private.valid_testimonial(p_document,false) then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17429);
 if p_revision=0 then
 if (select count(*) from portfolio_private.testimonial_drafts)>=100 then return false;end if;
 insert into portfolio_private.testimonial_drafts(slug,document,archived) values(p_slug,p_document,p_archived) on conflict do nothing;
 else update portfolio_private.testimonial_drafts set document=p_document,archived=p_archived,revision=revision+1,updated_at=now() where slug=p_slug and revision=p_revision;end if;
 get diagnostics n=row_count;return n=1;
end; $$;
create function public.portfolio_owner_testimonial_remove(p_slug text,p_revision integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if (select portfolio_private.owner_email_state('preview')->>'stage') is distinct from 'verified' then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17429);
 delete from portfolio_private.testimonial_drafts where slug=p_slug and revision=p_revision;
 get diagnostics n=row_count;return n=1;
end; $$;
create function public.portfolio_owner_testimonial_publish(p_slug text,p_revision integer,p_expected uuid,p_action text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_id uuid;d portfolio_private.testimonial_drafts%rowtype;n integer;
begin
 if (select portfolio_private.owner_email_state('preview')->>'stage') is distinct from 'verified' or p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_action is null or p_action not in ('publish','withdraw','restore') then return false;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17429);
 select publication_id into v_id from portfolio_private.testimonial_publications where slug=p_slug for update;
 if v_id is distinct from p_expected then return false;end if;
 if p_action='restore' then delete from portfolio_private.testimonial_publications where slug=p_slug;get diagnostics n=row_count;return n=1;end if;
 if v_id is null and (select count(*) from portfolio_private.testimonial_publications)>=100 then return false;end if;
 if p_action='publish' then
 select * into d from portfolio_private.testimonial_drafts where slug=p_slug and revision=p_revision and not archived for update;
 if not found or not portfolio_private.valid_testimonial(d.document,true) then return false;end if;
 insert into portfolio_private.testimonial_publications(slug,document,draft_revision,hidden) values(p_slug,d.document,d.revision,false)
 on conflict(slug) do update set document=excluded.document,draft_revision=excluded.draft_revision,hidden=false,publication_id=gen_random_uuid(),published_at=now();
 else
 insert into portfolio_private.testimonial_publications(slug,document,draft_revision,hidden) values(p_slug,null,null,true)
 on conflict(slug) do update set document=null,draft_revision=null,hidden=true,publication_id=gen_random_uuid(),published_at=now();
 end if;return true;
end; $$;
revoke all on function public.portfolio_owner_testimonial_publications() from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_testimonial_publications() to authenticated,service_role;
revoke all on function public.portfolio_owner_testimonial_drafts() from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_testimonial_drafts() to authenticated;
revoke all on function public.portfolio_owner_testimonial_save(text,jsonb,integer,boolean) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_testimonial_save(text,jsonb,integer,boolean) to authenticated;
revoke all on function public.portfolio_owner_testimonial_remove(text,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_testimonial_remove(text,integer) to authenticated;
revoke all on function public.portfolio_owner_testimonial_publish(text,integer,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_testimonial_publish(text,integer,uuid,text) to authenticated;
