-- Private draft-only bucket; never expose unpublished artwork by public URLs.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('portfolio-draft-media','portfolio-draft-media',false,3145728,array['image/png','image/jpeg','image/webp']);
create policy portfolio_draft_media_read on storage.objects for select to authenticated
using (bucket_id='portfolio-draft-media' and name ~ '^preview/[a-z0-9]+(-[a-z0-9]+)*/[0-9a-f-]{36}\.(png|jpg|webp)$'
and (select portfolio_private.owner_email_state('preview')->>'stage')='verified');
create policy portfolio_draft_media_insert on storage.objects for insert to authenticated
with check (bucket_id='portfolio-draft-media' and name ~ '^preview/[a-z0-9]+(-[a-z0-9]+)*/[0-9a-f-]{36}\.(png|jpg|webp)$'
and (select portfolio_private.owner_email_state('preview')->>'stage')='verified'
and exists(select 1 from portfolio_private.project_drafts d where d.environment='preview' and d.slug=split_part(name,'/',2) and not d.archived));
-- No update/delete policy: immutable uploads. Gallery removal only changes
-- draft references, keeping uploaded files recoverable until cleanup is designed.
