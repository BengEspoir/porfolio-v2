-- Run on an empty dedicated TEST portfolio database after the schema is applied.
-- No external email is sent. All synthetic data and counters are rolled back.
begin;
do $$
declare
 doc jsonb:='{"kind":"cv","name":"Synthetic test","email":"test@example.invalid","goal":"SQL verification"}'::jsonb;
 req uuid:='11111111-1111-4111-8111-111111111111';
 claim uuid:='22222222-2222-4222-8222-222222222222';
 second_claim uuid:='33333333-3333-4333-8333-333333333333';
 ip text:=repeat('a',64);
 email_hash text:=repeat('b',64);
 result text;
 i integer;
 retry_req uuid:=gen_random_uuid();
 stale_req uuid:=gen_random_uuid();
 retry_ip text:=repeat('d',64);
 retry_email text:=repeat('e',64);
begin
 if has_table_privilege('anon','public.portfolio_submission_requests','SELECT') or
    has_table_privilege('authenticated','public.portfolio_submission_requests','INSERT') or
    has_function_privilege('anon','public.portfolio_claim_submission(text,uuid,uuid,jsonb,text,text)','EXECUTE') or
    has_function_privilege('authenticated','public.portfolio_finish_submission(uuid,uuid,text,text)','EXECUTE')
 then raise exception 'Unexpected public privilege'; end if;
 if not has_function_privilege('service_role','public.portfolio_claim_submission(text,uuid,uuid,jsonb,text,text)','EXECUTE') then raise exception 'Server grant missing'; end if;
 if public.portfolio_claim_submission('preview',req,claim,doc,ip,email_hash)<>'send' then raise exception 'Initial claim failed'; end if;
 if public.portfolio_claim_submission('preview',req,second_claim,doc,ip,email_hash)<>'busy' then raise exception 'Concurrent send not blocked'; end if;
 if public.portfolio_claim_submission('preview',req,second_claim,doc||'{"goal":"changed"}'::jsonb,ip,email_hash)<>'conflict' then raise exception 'ID conflict not blocked'; end if;
 if public.portfolio_finish_submission(req,second_claim,'wrong-token',null) then raise exception 'Wrong lease finalized'; end if;
 if not public.portfolio_finish_submission(req,claim,null,'unconfirmed') then raise exception 'Failure not saved'; end if;
 if public.portfolio_claim_submission('preview',req,second_claim,doc,ip,email_hash)<>'send' then raise exception 'Retry failed'; end if;
 if not public.portfolio_finish_submission(req,second_claim,'synthetic-receipt',null) then raise exception 'Receipt not recorded'; end if;
 if public.portfolio_claim_submission('preview',req,claim,doc,ip,email_hash)<>'accepted' then raise exception 'Duplicate not suppressed'; end if;
 if (select count(*) from public.portfolio_submission_requests where request_id=req)<>1 then raise exception 'Duplicate row'; end if;
 for i in 1..3 loop
  result:=public.portfolio_claim_submission('preview',gen_random_uuid(),gen_random_uuid(),doc,ip,email_hash);
  if result<>'send' then raise exception 'Unexpected early limiter: %',result; end if;
 end loop;
 if public.portfolio_claim_submission('preview',gen_random_uuid(),gen_random_uuid(),doc,ip,email_hash)<>'limited' then raise exception 'Rate limit not enforced'; end if;
 if public.portfolio_claim_submission('preview',gen_random_uuid(),gen_random_uuid(),doc,repeat('c',64),email_hash)<>'limited' then raise exception 'Email limit bypassed by IP change'; end if;
 -- New source for retry-cap and stale lease checks.
 if public.portfolio_claim_submission('preview',retry_req,claim,doc,retry_ip,retry_email)<>'send' then raise exception 'Retry setup failed'; end if;
 for i in 1..3 loop
  if not public.portfolio_finish_submission(retry_req,claim,null,'unconfirmed') then raise exception 'Failure finalization failed'; end if;
  result:=public.portfolio_claim_submission('preview',retry_req,claim,doc,retry_ip,retry_email);
  if i<3 and result<>'send' then raise exception 'Expected retry'; end if;
  if i=3 and result<>'review' then raise exception 'Retry cap not enforced'; end if;
 end loop;
 if public.portfolio_claim_submission('preview',stale_req,claim,doc,repeat('f',64),repeat('1',64))<>'send' then raise exception 'Stale setup failed'; end if;
 update public.portfolio_submission_requests set lease_until=clock_timestamp()-interval '1 second' where request_id=stale_req;
 if public.portfolio_claim_submission('preview',stale_req,second_claim,doc,repeat('f',64),repeat('1',64))<>'send' then raise exception 'Expired lease not reclaimed'; end if;
 if public.portfolio_finish_submission(stale_req,claim,'stale-receipt',null) then raise exception 'Stale attempt overwrote lease'; end if;
 if not public.portfolio_finish_submission(stale_req,second_claim,null,'unconfirmed') then raise exception 'Stale test failure not stored'; end if;
 update public.portfolio_submission_requests set first_attempt_at=clock_timestamp()-interval '23 hours 1 minute' where request_id=stale_req;
 if public.portfolio_claim_submission('preview',stale_req,claim,doc,repeat('f',64),repeat('1',64))<>'review' then raise exception 'Provider idempotency expiry not respected'; end if;
 insert into public.portfolio_submission_rate_limits(bucket_key,window_start,count)
 values('global:day',date_bin(interval '1 day',clock_timestamp(),'2000-01-01 00:00:00+00'::timestamptz),50)
 on conflict(bucket_key,window_start) do update set count=50;
 if public.portfolio_claim_submission('production',gen_random_uuid(),gen_random_uuid(),doc,repeat('2',64),repeat('3',64))<>'limited' then raise exception 'Global cap not enforced'; end if;
end;
$$;
rollback;
