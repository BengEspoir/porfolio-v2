-- Additive owner notification center. Existing submissions remain the source of truth.
begin;
create table if not exists portfolio_private.owner_notification_reads (
 environment text not null check(environment in ('preview','production')),
 owner_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null references public.portfolio_submission_requests(request_id) on delete cascade,
 read_at timestamptz not null default now(),
 primary key(environment,owner_id,request_id)
);
alter table portfolio_private.owner_notification_reads enable row level security;
revoke all on table portfolio_private.owner_notification_reads from public, anon, authenticated, service_role;

create or replace function portfolio_private.owner_notifications(p_environment text,p_action text,p_request uuid default null)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare
 v_user uuid := auth.uid();
 v_state jsonb;
 v_count bigint;
 v_rows jsonb;
 v_kind text;
 v_scope text;
 v_created timestamptz;
 v_offset integer;
 v_data jsonb;
begin
 if p_environment is null or p_environment not in ('preview','production') then
  raise exception 'Invalid environment' using errcode='22023';
 end if;
 v_state := portfolio_private.owner_email_state(p_environment);
 if v_user is null or v_state->>'stage' is distinct from 'verified' or v_state->>'otpVerified' is distinct from 'true' then
  raise exception 'Owner authorization required' using errcode='42501';
 end if;
 if p_action='list' and p_request is null then
  select count(*) into v_count from public.portfolio_submission_requests q
   where q.environment=p_environment and not exists (
    select 1 from portfolio_private.owner_notification_reads r
     where r.environment=p_environment and r.owner_id=v_user and r.request_id=q.request_id);
  select coalesce(jsonb_agg(to_jsonb(x) order by x.unread desc,x."createdAt" desc,x.id desc),'[]'::jsonb)
   into v_rows from (
   select q.request_id as id,q.kind,
    left(coalesce(nullif(trim(q.document->>'name'),''),'Portfolio visitor'),100) as name,
    left(coalesce(nullif(trim(q.document->>'goal'),''),nullif(trim(q.document->>'message'),''),'New portfolio request'),180) as summary,
    q.created_at as "createdAt",r.request_id is null as unread,
    case when q.kind='access' and q.document->>'scope'='agriculnet' then 'reading-rooms' else 'inbox' end as section
   from public.portfolio_submission_requests q
   left join portfolio_private.owner_notification_reads r on r.environment=p_environment and r.owner_id=v_user and r.request_id=q.request_id
   where q.environment=p_environment
   order by (r.request_id is null) desc,q.created_at desc,q.request_id desc limit 30
  ) x;
  return jsonb_build_object('unread',v_count,'rows',v_rows);
 elsif p_action='read' and p_request is not null then
  if not exists(select 1 from public.portfolio_submission_requests where environment=p_environment and request_id=p_request) then
   return jsonb_build_object('ok',false);
  end if;
  insert into portfolio_private.owner_notification_reads(environment,owner_id,request_id)
   values(p_environment,v_user,p_request) on conflict do nothing;
  return jsonb_build_object('ok',true);
 elsif p_action='read_all' and p_request is null then
  insert into portfolio_private.owner_notification_reads(environment,owner_id,request_id)
   select p_environment,v_user,q.request_id from public.portfolio_submission_requests q where q.environment=p_environment
   on conflict do nothing;
  return jsonb_build_object('ok',true);
 elsif p_action='locate' and p_request is not null then
  select kind,document->>'scope',created_at into v_kind,v_scope,v_created
   from public.portfolio_submission_requests where environment=p_environment and request_id=p_request;
  if not found then return null;end if;
  if v_kind='access' and v_scope='agriculnet' then
   select ((count(*)/25)*25)::integer into v_offset from public.portfolio_submission_requests q
    where q.environment=p_environment and q.kind='access' and q.document->>'scope'='agriculnet'
    and q.created_at>v_created;
   if p_environment='production' then v_data:=portfolio_live.owner_access_list('production',v_offset);
   else v_data:=portfolio_private.owner_access_list('preview',v_offset);end if;
   return jsonb_build_object('section','reading-rooms','offset',v_offset,'data',v_data);
  else
   select ((count(*)/25)*25)::integer into v_offset from public.portfolio_submission_requests q
    where q.environment=p_environment and (q.created_at,q.request_id)>(v_created,p_request);
   if p_environment='production' then v_data:=portfolio_live.owner_inbox_list('production',25,v_offset);
   else v_data:=portfolio_private.owner_inbox_list('preview',25,v_offset);end if;
   return jsonb_build_object('section','inbox','offset',v_offset,'data',v_data);
  end if;
 end if;
 raise exception 'Invalid notification operation' using errcode='22023';
end;
$$;
revoke all on function portfolio_private.owner_notifications(text,text,uuid) from public, anon, authenticated, service_role;
grant execute on function portfolio_private.owner_notifications(text,text,uuid) to authenticated;
create or replace function public.portfolio_owner_notifications(p_environment text,p_action text,p_request uuid default null)
returns jsonb language sql security invoker set search_path to ''
as $$ select portfolio_private.owner_notifications(p_environment,p_action,p_request); $$;
revoke all on function public.portfolio_owner_notifications(text,text,uuid) from public, anon, authenticated, service_role;
grant execute on function public.portfolio_owner_notifications(text,text,uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
