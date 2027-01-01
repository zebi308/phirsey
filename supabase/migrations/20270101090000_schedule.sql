-- Every 10 minutes: create due messages. If the app's address is known, the app is called
-- so it can also send them to phones. Otherwise they still appear on customers' cards.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

create function private.tick() returns void language plpgsql security definer set search_path = '' as $$
declare s public.platform_settings;
begin
  select * into s from public.platform_settings;
  if s.cron_url is null or s.cron_secret is null then perform public.run_scheduled(); return; end if;
  perform net.http_post(url := s.cron_url, headers := jsonb_build_object('Authorization', 'Bearer ' || s.cron_secret, 'Content-Type', 'application/json'), body := '{}'::jsonb, timeout_milliseconds := 55000);
end $$;
revoke all on function private.tick() from public, anon, authenticated;
select cron.schedule('phirsay-tick', '*/10 * * * *', 'select private.tick()');
