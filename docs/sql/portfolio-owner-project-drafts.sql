-- Additive, Preview-scoped drafts. No public read path or production publishing.
create table portfolio_private.project_drafts(
 environment text not null check(environment='preview'),
 slug text not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 document jsonb not null check(jsonb_typeof(document)='object' and octet_length(document::text)<=60000),
 revision integer not null default 1 check(revision>0),
 archived boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(environment,slug)
);
alter table portfolio_private.project_drafts enable row level security;
revoke all on table portfolio_private.project_drafts from public,anon,authenticated,service_role;
grant select,insert,update,delete on table portfolio_private.project_drafts to authenticated;
create policy owner_project_drafts_select on portfolio_private.project_drafts for select to authenticated using (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy owner_project_drafts_insert on portfolio_private.project_drafts for insert to authenticated with check (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy owner_project_drafts_update on portfolio_private.project_drafts for update to authenticated using (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified') with check (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy owner_project_drafts_delete on portfolio_private.project_drafts for delete to authenticated using (environment='preview' and (select portfolio_private.owner_email_state('preview')->>'stage')='verified');

create function public.portfolio_owner_project_drafts()
returns jsonb language plpgsql stable security invoker set search_path='' as $$
begin
 if portfolio_private.owner_email_state('preview')->>'stage'<>'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('slug',slug,'document',document,'revision',revision,'archived',archived,'updatedAt',updated_at) order by slug) from portfolio_private.project_drafts where environment='preview'),'[]'::jsonb);
end; $$;
revoke all on function public.portfolio_owner_project_drafts() from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_project_drafts() to authenticated;

create function public.portfolio_owner_project_save(p_slug text,p_document jsonb,p_revision integer,p_archived boolean)
returns text language plpgsql security invoker set search_path='' as $$
declare v_count integer;
begin
 if portfolio_private.owner_email_state('preview')->>'stage'<>'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 if p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>80 or p_document is null or jsonb_typeof(p_document)<>'object' or octet_length(p_document::text)>60000 or p_revision is null or p_revision<0 or p_archived is null then return 'invalid'; end if;
 -- Serialize creation to keep the small personal CMS bounded.
 perform pg_catalog.pg_advisory_xact_lock(815203,17425);
 if p_revision=0 then
  if (select count(*) from portfolio_private.project_drafts where environment='preview')>=100 then return 'limit'; end if;
  insert into portfolio_private.project_drafts(environment,slug,document,archived) values('preview',p_slug,p_document,p_archived) on conflict do nothing;
 else
  update portfolio_private.project_drafts set document=p_document,revision=revision+1,archived=p_archived,updated_at=now() where environment='preview' and slug=p_slug and revision=p_revision;
 end if;
 get diagnostics v_count=row_count;
 return case when v_count=1 then 'saved' else 'conflict' end;
end; $$;
revoke all on function public.portfolio_owner_project_save(text,jsonb,integer,boolean) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_project_save(text,jsonb,integer,boolean) to authenticated;

create function public.portfolio_owner_project_remove(p_slug text,p_revision integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_count integer;
begin
 if portfolio_private.owner_email_state('preview')->>'stage'<>'verified' then raise exception 'Owner verification required' using errcode='42501'; end if;
 delete from portfolio_private.project_drafts where environment='preview' and slug=p_slug and revision=p_revision;
 get diagnostics v_count=row_count;
 return v_count=1;
end; $$;
revoke all on function public.portfolio_owner_project_remove(text,integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_project_remove(text,integer) to authenticated;
