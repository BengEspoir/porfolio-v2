-- Privacy-minimized analytics, separate from submission records; Preview only.
create table portfolio_private.analytics_start(id boolean primary key default true check(id),started_at timestamptz not null default now());
insert into portfolio_private.analytics_start default values;
create table portfolio_private.analytics_events(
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
create index analytics_events_time_idx on portfolio_private.analytics_events(recorded_at);
create table portfolio_private.analytics_budget(bucket timestamptz not null,scope text not null,hits integer not null check(hits>0),primary key(bucket,scope));
alter table portfolio_private.analytics_start enable row level security;
alter table portfolio_private.analytics_events enable row level security;
alter table portfolio_private.analytics_budget enable row level security;
revoke all on table portfolio_private.analytics_start,portfolio_private.analytics_events,portfolio_private.analytics_budget from public,anon,authenticated,service_role;
grant select on portfolio_private.analytics_start to service_role;
grant select,insert,update,delete on portfolio_private.analytics_events,portfolio_private.analytics_budget to service_role;
create function public.portfolio_analytics_record(p_id uuid,p_visit uuid,p_kind text,p_path text,p_source text,p_device text,p_value double precision,p_budget text)
returns text language plpgsql security invoker set search_path='' as $$
declare t timestamptz:=clock_timestamp(); h timestamptz:=date_trunc('hour',t);d timestamptz:=date_trunc('day',t); n integer;v portfolio_private.analytics_events%rowtype;
begin
 if p_id is null or p_visit is null or p_kind is null or p_kind not in ('view','engaged','LCP','INP','CLS','TTFB','FCP') or p_path is null or length(p_path)>100 or p_path !~ '^(/|/(about|work|insights|process|contact|consultation|project-brief|request-cv|expertise)|/(work|insights)/[a-z0-9]+(-[a-z0-9]+)*)$' or p_source is null or p_source not in ('direct','search','social','referral','internal') or p_device is null or p_device not in ('mobile','tablet','desktop') or p_budget is null or p_budget !~ '^[0-9a-f]{64}$' then return 'invalid';end if;
 if p_kind in ('view','engaged') then if p_value is not null then return 'invalid';end if;
 elsif p_value is null or not(p_value>=0 and p_value<=case when p_kind='CLS' then 20 else 120000 end) then return 'invalid';end if;
 -- One global lock for the small Preview workload; cap both write attempts and storage.
 perform pg_catalog.pg_advisory_xact_lock(815203,17430);
 insert into portfolio_private.analytics_budget(bucket,scope,hits) values(d,'global',1)
 on conflict(bucket,scope) do update set hits=portfolio_private.analytics_budget.hits+1 where portfolio_private.analytics_budget.hits<5000 returning hits into n;
 if n is null then return 'limited';end if;
 if n=1 then
 delete from portfolio_private.analytics_events where recorded_at<t-interval '90 days';
 delete from portfolio_private.analytics_budget where bucket<d-interval '2 days';
 end if;
 n:=null;
 insert into portfolio_private.analytics_budget(bucket,scope,hits) values(h,p_budget,1)
 on conflict(bucket,scope) do update set hits=portfolio_private.analytics_budget.hits+1 where portfolio_private.analytics_budget.hits<300 returning hits into n;
 if n is null then return 'limited';end if;
 if p_kind<>'view' then
 select * into v from portfolio_private.analytics_events where view_id=p_id and kind='view' and visit_id=p_visit and path=p_path and recorded_at>t-interval '1 day';
 if not found then return 'missing_view';end if;
 if p_kind='engaged' and t<v.recorded_at+interval '9 seconds' then return 'invalid';end if;
 p_source:=v.source;p_device:=v.device;
 else
 select * into v from portfolio_private.analytics_events where view_id=p_id and kind='view';
 if found then return 'duplicate';end if;
 end if;
 insert into portfolio_private.analytics_events(view_id,visit_id,kind,path,source,device,value,recorded_at) values(p_id,p_visit,p_kind,p_path,p_source,p_device,p_value,case when p_kind='view' then t else v.recorded_at end)
 on conflict(view_id,kind) do update set value=excluded.value where excluded.kind in ('LCP','INP','CLS','TTFB','FCP') and portfolio_private.analytics_events.visit_id=excluded.visit_id and portfolio_private.analytics_events.path=excluded.path;
 return 'recorded';
end; $$;
revoke all on function public.portfolio_analytics_record(uuid,uuid,text,text,text,text,double precision,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_analytics_record(uuid,uuid,text,text,text,text,double precision,text) to service_role;
create function portfolio_private.owner_analytics_report(p_days integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare start_at timestamptz; since_at timestamptz; end_day date:=(now() at time zone 'Africa/Douala')::date; start_day date;report jsonb;
begin
 if auth.uid() is null or portfolio_private.owner_email_state('preview')->>'stage' is distinct from 'verified' then raise exception 'Owner authorization required' using errcode='42501';end if;
 if p_days is null or p_days not in (7,30,90) then raise exception 'Invalid period' using errcode='22023';end if;
 select started_at into start_at from portfolio_private.analytics_start where id;
 start_day:=end_day-(p_days-1);
 since_at:=greatest(start_at,start_day::timestamp at time zone 'Africa/Douala',now()-interval '90 days');
 with events as materialized(select * from portfolio_private.analytics_events where recorded_at>=since_at),
 views as materialized(select * from events where kind='view'),
 requests as materialized(select kind,created_at from public.portfolio_submission_requests where environment='preview' and notification_state='accepted' and created_at>=since_at),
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
revoke all on function portfolio_private.owner_analytics_report(integer) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_analytics_report(integer) to authenticated;
create function public.portfolio_owner_analytics_report(p_days integer)
returns jsonb language sql stable security invoker set search_path='' as $$select portfolio_private.owner_analytics_report(p_days);$$;
revoke all on function public.portfolio_owner_analytics_report(integer) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_analytics_report(integer) to authenticated;
