-- Preview-only Web Push: no visitor data in notifications, no public subscription.
create table portfolio_private.owner_push_key(
 environment text primary key check(environment='preview'),
 public_key text not null check(public_key ~ '^[A-Za-z0-9_-]{87}$'),
 private_jwk jsonb not null check(jsonb_typeof(private_jwk)='object'),
 created_at timestamptz not null default now()
);
create table portfolio_private.owner_push_devices(
 id uuid primary key default gen_random_uuid(),user_id uuid not null,endpoint text not null unique check(length(endpoint)<=2048 and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com)/[^[:space:]?#]+$'),
 label text not null check(length(label) between 1 and 80),created_at timestamptz not null default now(),last_test_at timestamptz
);
create table portfolio_private.owner_push_events(request_id uuid primary key,claimed_at timestamptz not null default now());
alter table portfolio_private.owner_push_key enable row level security;
revoke all on table portfolio_private.owner_push_key from public,anon,authenticated,service_role;
alter table portfolio_private.owner_push_devices enable row level security;
revoke all on table portfolio_private.owner_push_devices from public,anon,authenticated,service_role;
alter table portfolio_private.owner_push_events enable row level security;
revoke all on table portfolio_private.owner_push_events from public,anon,authenticated,service_role;
grant select,insert on portfolio_private.owner_push_key to service_role;
grant delete on portfolio_private.owner_push_devices to service_role;
grant select(id) on portfolio_private.owner_push_devices to service_role;
create function public.portfolio_owner_push_key(p_public text,p_private jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare k portfolio_private.owner_push_key%rowtype;
begin
 select * into k from portfolio_private.owner_push_key where environment='preview';
 if not found then
 if p_public is null or p_public !~ '^[A-Za-z0-9_-]{87}$' or p_private is null or jsonb_typeof(p_private)<>'object' or p_private->>'kty'<>'EC' or p_private->>'crv'<>'P-256' or coalesce(p_private->>'d','') !~ '^[A-Za-z0-9_-]{43}$' then return null;end if;
 insert into portfolio_private.owner_push_key(environment,public_key,private_jwk) values('preview',p_public,p_private) on conflict do nothing;
 select * into k from portfolio_private.owner_push_key where environment='preview';
 end if;
 return jsonb_build_object('publicKey',k.public_key,'privateJwk',k.private_jwk);
end; $$;
revoke all on function public.portfolio_owner_push_key(text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_push_key(text,jsonb) to service_role;

create function portfolio_private.owner_push_device(p_action text,p_id uuid,p_endpoint text,p_label text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_id uuid;v_endpoint text;v_rows jsonb;
begin
 if v_user is null or portfolio_private.owner_email_state('preview')->>'stage' is distinct from 'verified' then return null;end if;
 perform pg_catalog.pg_advisory_xact_lock(815203,17428);
 if p_action='list' then
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'label',label,'createdAt',created_at,'endpoint',endpoint) order by created_at desc),'[]'::jsonb) into v_rows from portfolio_private.owner_push_devices where user_id=v_user;
 return v_rows;
 elsif p_action='subscribe' then
 if p_endpoint is null or length(p_endpoint)>2048 or p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com)/[^[:space:]?#]+$' or p_label is null or length(btrim(p_label)) not between 1 and 80 then return null;end if;
 select id into v_id from portfolio_private.owner_push_devices where user_id=v_user and endpoint=p_endpoint;
 if v_id is not null then return jsonb_build_object('id',v_id);end if;
 if (select count(*) from portfolio_private.owner_push_devices where user_id=v_user)>=5 then return null;end if;
 insert into portfolio_private.owner_push_devices(user_id,endpoint,label) values(v_user,p_endpoint,p_label) on conflict do nothing returning id into v_id;
 if v_id is null then return null;end if;return jsonb_build_object('id',v_id);
 elsif p_action='remove' then
 delete from portfolio_private.owner_push_devices where user_id=v_user and id=p_id returning id into v_id;
 if v_id is null then return null;end if;return jsonb_build_object('id',v_id);
 elsif p_action='test' then
 update portfolio_private.owner_push_devices set last_test_at=now() where user_id=v_user and id=p_id and (last_test_at is null or last_test_at<now()-interval '60 seconds') returning endpoint into v_endpoint;
 if v_endpoint is null then return null;end if;return jsonb_build_object('endpoint',v_endpoint);
 end if;return null;
end; $$;
revoke all on function portfolio_private.owner_push_device(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_push_device(text,uuid,text,text) to authenticated;
create function public.portfolio_owner_push_device(p_action text,p_id uuid,p_endpoint text,p_label text)
returns jsonb language sql security invoker set search_path='' as $$select portfolio_private.owner_push_device(p_action,p_id,p_endpoint,p_label);$$;
revoke all on function public.portfolio_owner_push_device(text,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_push_device(text,uuid,text,text) to authenticated;

-- Only the trusted application server may claim an accepted real Preview request.
create function portfolio_private.owner_push_claim(p_request uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_rows jsonb;v_id uuid;
begin
 if p_request is null or not exists(select 1 from public.portfolio_submission_requests where request_id=p_request and environment='preview' and notification_state='accepted') then return '[]'::jsonb;end if;
 insert into portfolio_private.owner_push_events(request_id) values(p_request) on conflict do nothing returning request_id into v_id;
 if v_id is null then return '[]'::jsonb;end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'endpoint',d.endpoint)),'[]'::jsonb) into v_rows
 from portfolio_private.owner_push_devices d join portfolio_private.owner_accounts a on a.user_id=d.user_id and a.environment='preview' and a.active
 join auth.users u on u.id=d.user_id and u.email_confirmed_at is not null and lower(u.email)=a.otp_email and u.deleted_at is null and not coalesce(u.is_anonymous,true) and (u.banned_until is null or u.banned_until<=now());
 return v_rows;
end; $$;
revoke all on function portfolio_private.owner_push_claim(uuid) from public,anon,authenticated,service_role;
grant execute on function portfolio_private.owner_push_claim(uuid) to service_role;
create function public.portfolio_owner_push_claim(p_request uuid)
returns jsonb language sql security invoker set search_path='' as $$select portfolio_private.owner_push_claim(p_request);$$;
revoke all on function public.portfolio_owner_push_claim(uuid) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_push_claim(uuid) to service_role;
create function public.portfolio_owner_push_forget(p_id uuid)
returns void language sql security invoker set search_path='' as $$delete from portfolio_private.owner_push_devices where id=p_id;$$;
revoke all on function public.portfolio_owner_push_forget(uuid) from public,anon,authenticated,service_role;
grant execute on function public.portfolio_owner_push_forget(uuid) to service_role;
