-- Checks the loyalty rules and the access rules, then rolls everything back by
-- raising ALL_PASSED on purpose.  Run: npm run test:db
do $$
declare u1 uuid := gen_random_uuid(); u2 uuid := gen_random_uuid(); u3 uuid := gen_random_uuid(); b1 uuid; b2 uuid; c1 uuid; cp uuid; cc uuid; cu uuid; cu2 uuid; t text; p1 uuid; pp uuid; pc uuid; br uuid; r jsonb; n int; s1 uuid; d1 uuid; rw uuid; tx uuid; i int;
begin
  insert into auth.users (id, email, aud, role) values (u1, 'a@test.invalid', 'authenticated', 'authenticated'), (u2, 'b@test.invalid', 'authenticated', 'authenticated'), (u3, 'c@test.invalid', 'authenticated', 'authenticated');
  b1 := public.register_business(u1, 'Owner A', 'a@test.invalid', 'Test Cafe', 'rules-test', 'coffee', '+923001234567', 'growth', 'monthly', null);
  b2 := public.register_business(u2, 'Owner B', 'b@test.invalid', 'Test Cafe', 'rules-test', 'bakery', '+923001234568', 'starter', 'monthly', null);
  assert (select slug from public.businesses where id = b2) = 'rules-test-2', 'slug clash';
  select id into c1 from public.cards where business_id = b1;
  select id into br from public.branches where business_id = b1;
  cu := public.create_customer('+923009999901', 'Ayesha Khan', (now() at time zone 'Asia/Karachi')::date - 10000, '1234');
  begin perform public.join_card(cu, c1, br, true); assert false, 'joined pending business'; exception when raise_exception then assert sqlerrm = 'BUSINESS_CLOSED', sqlerrm; end;
  perform public.approve_business(b1, 'test'); perform public.approve_business(b2, 'test');
  assert private.access_state(b1) = 'trial', 'trial';
  begin perform public.create_customer('+923009999901', 'Someone', null, '1234'); assert false, 'dup phone'; exception when raise_exception then assert sqlerrm = 'PHONE_TAKEN', sqlerrm; end;
  t := public.join_card(cu, c1, br, true);
  assert t = public.join_card(cu, c1, br, false), 'join twice gives the same card';
  select id into p1 from public.passes where token = t;
  -- PINs
  assert public.check_customer_pin('+923009999901', '1234') = cu, 'pin ok';
  for i in 1..5 loop assert public.check_customer_pin('+923009999901', '0000') is null, 'bad pin'; end loop;
  begin perform public.check_customer_pin('+923009999901', '1234'); assert false, 'not locked'; exception when raise_exception then assert sqlerrm = 'PIN_LOCKED', sqlerrm; end;
  -- one stamp a day, undo, earning
  perform public.add_stamp(p1, br, null, u1);
  begin perform public.add_stamp(p1, br, null, u1); assert false, 'two stamps'; exception when raise_exception then assert sqlerrm = 'STAMPED_TODAY', sqlerrm; end;
  select id into tx from public.transactions where pass_id = p1;
  perform public.undo_last(p1, tx);
  assert (select stamps from public.passes where id = p1) = 0 and (select visits from public.memberships where customer_id = cu) = 0, 'undo';
  for i in 1..8 loop
    update public.transactions set local_day = local_day - 20 + i where pass_id = p1 and kind = 'stamp' and local_day = private.today(b1);
    r := public.add_stamp(p1, br, null, u1);
  end loop;
  assert r->>'reward' = 'One free coffee' and (select stamps from public.passes where id = p1) = 0, 'reward on 8th: ' || r::text;
  select id into rw from public.rewards where pass_id = p1 and status = 'ready';
  perform public.redeem_reward(rw, br, null, u1);
  begin perform public.redeem_reward(rw, br, null, u1); assert false, 'double redeem'; exception when raise_exception then assert sqlerrm = 'REWARD_USED', sqlerrm; end;
  begin perform public.undo_last(p1, tx); assert false, 'old undo'; exception when raise_exception then assert sqlerrm = 'NOT_LATEST', sqlerrm; end;
  select id into tx from public.transactions where pass_id = p1 and kind = 'redeem'; perform public.undo_last(p1, tx);
  assert (select status from public.rewards where id = rw) = 'ready', 'undo redeem';
  select id into tx from public.transactions where pass_id = p1 and undone_at is null order by created_at desc limit 1; perform public.undo_last(p1, tx);
  assert (select status from public.rewards where id = rw) = 'void' and (select stamps from public.passes where id = p1) = 7, 'undo full card';
  -- points
  insert into public.cards (business_id, type, name, status, rupees_per_point, levels) values (b1, 'points', 'Points', 'live', 100, '[{"points":10,"reward":"Free cookie"}]') returning id into cp;
  t := public.join_card(cu, cp, br, true); select id into pp from public.passes where token = t;
  perform public.add_points(pp, 1550, br, null, u1);
  assert (select points from public.passes where id = pp) = 15, 'points';
  begin perform public.add_points(pp, 1550, br, null, u1); assert false, 'repeat'; exception when raise_exception then assert sqlerrm = 'JUST_ADDED', sqlerrm; end;
  perform public.redeem_points(pp, 10, br, null, u1);
  begin perform public.redeem_points(pp, 10, br, null, u1); assert false, 'overspend'; exception when raise_exception then assert sqlerrm = 'NOT_ENOUGH_POINTS', sqlerrm; end;
  select id into tx from public.transactions where pass_id = pp and kind = 'redeem'; perform public.undo_last(pp, tx);
  assert (select points from public.passes where id = pp) = 15, 'points returned';
  begin perform public.add_stamp(pp, br, null, u1); assert false, 'wrong type'; exception when raise_exception then assert sqlerrm = 'WRONG_TYPE', sqlerrm; end;
  -- coupons and plan limits
  insert into public.cards (business_id, type, name, status, reward, use_limit) values (b1, 'coupon', 'Coupon', 'live', '20% off', 1) returning id into cc;
  t := public.join_card(cu, cc, br, true); select id into pc from public.passes where token = t;
  perform public.use_coupon(pc, br, null, u1);
  begin perform public.use_coupon(pc, br, null, u1); assert false, 'coupon twice'; exception when raise_exception then assert sqlerrm = 'COUPON_USED', sqlerrm; end;
  begin insert into public.cards (business_id, type, name, status, reward, use_limit) values (b2, 'coupon', 'Coupon', 'live', '20% off', 1); assert false, 'starter coupon'; exception when raise_exception then assert sqlerrm = 'PLAN_COUPON', sqlerrm; end;
  insert into public.branches (business_id, name) values (b2, 'Second');
  begin insert into public.branches (business_id, name) values (b2, 'Third'); assert false, 'starter branches'; exception when raise_exception then assert sqlerrm = 'BRANCH_LIMIT', sqlerrm; end;
  begin delete from public.cards where id = c1; assert false, 'deleted used card'; exception when raise_exception then assert sqlerrm = 'CARD_HAS_MEMBERS', sqlerrm; end;
  -- staff PIN at the till
  s1 := public.save_staff(b1, null, 'Maham', 'Cashier', true, true, '4321');
  insert into public.till_devices (business_id, branch_id, name) values (b1, br, 'Counter') returning id into d1;
  assert not public.till_sign_in(d1, s1, '0000') and public.till_sign_in(d1, s1, '4321'), 'till pin';
  -- messages: consent, limits, automation
  cu2 := public.create_customer('+923009999902', 'No Consent', null, '1234'); perform public.join_card(cu2, c1, br, false);
  r := public.send_message(b1, u1, 'Salam {first_name}, from {business}', '{"type":"all"}', null);
  assert (r->>'recipients')::int = 1, 'consent only: ' || r::text;
  assert (select body from public.message_recipients where business_id = b1) = 'Salam Ayesha, from Test Cafe', 'fill';
  r := public.send_message(b1, u1, 'Again', '{"type":"all"}', null); assert (r->>'recipients')::int = 0, 'waiting period';
  for i in 1..3 loop perform public.send_message(b1, u1, 'x', '{"type":"all"}', null); end loop;
  begin perform public.send_message(b1, u1, 'x', '{"type":"all"}', null); assert false, 'limit'; exception when raise_exception then assert sqlerrm = 'DAILY_LIMIT', sqlerrm; end;
  begin perform public.send_message(b2, u2, 'x', '{"type":"all"}', now() + interval '1 day'); assert false, 'schedule on starter'; exception when raise_exception then assert sqlerrm = 'PLAN_SCHEDULE', sqlerrm; end;
  delete from public.message_recipients where business_id = b1;
  update public.automations set enabled = true, enabled_at = now() - interval '2 days' where business_id = b1;
  update public.passes set created_at = now() - interval '3 hours' where business_id = b1;
  -- whatever the real clock says, pretend the shop's local time is midday
  update public.businesses set timezone = (select name from pg_timezone_names where extract(hour from now() at time zone name) = 13 and name like '%/%' limit 1) where id = b1;
  perform public.run_scheduled(); perform public.run_scheduled();
  select count(*) into n from public.message_recipients where business_id = b1; assert n = 1, 'one automatic message a day, got ' || n;
  -- money
  insert into public.invoices (business_id, plan, billing, branches, plan_amount, setup_amount) values (b2, 'growth', 'annual', 1, 120000, 10000);
  perform public.mark_invoice_paid((select id from public.invoices where business_id = b2), 'test');
  assert private.access_state(b2) = 'paid' and private.plan(b2) = 'growth' and (select period_ends_at > now() + interval '370 days' from public.subscriptions where business_id = b2), 'paid keeps the rest of the trial';
  update public.subscriptions set trial_ends_at = now() - interval '1 day' where business_id = b1;
  assert private.access_state(b1) = 'expired', 'expired';
  begin perform public.use_coupon(pc, br, null, u1); assert false, 'works after expiry'; exception when raise_exception then assert sqlerrm = 'BUSINESS_CLOSED', sqlerrm; end;
  update public.subscriptions set trial_ends_at = now() + interval '1 day' where business_id = b1;

  -- ---- what a signed-in owner can and cannot reach ----
  insert into public.business_members (business_id, user_id, name, email, role, can_edit, can_reports) values (b1, u3, 'Manager', 'c@test.invalid', 'manager', false, false);
  perform set_config('request.jwt.claims', json_build_object('sub', u2, 'role', 'authenticated')::text, true); set local role authenticated;
  assert (select count(*) from public.businesses) = 1 and (select count(*) from public.customers) = 0 and (select count(*) from public.transactions) = 0 and (select count(*) from public.member_list) = 0, 'owner B sees only their own';
  update public.cards set name = 'Hacked' where id = c1; get diagnostics n = row_count; assert n = 0, 'cross-tenant edit';
  begin insert into public.branches (business_id, name) values (b1, 'Hacked'); assert false, 'cross-tenant insert'; exception when insufficient_privilege then null; end;
  begin perform public.report(b1, current_date - 7, current_date); assert false, 'cross-tenant report'; exception when raise_exception then assert sqlerrm = 'FORBIDDEN', sqlerrm; end;
  begin perform public.add_stamp(p1, br, null, u2); assert false, 'owner called add_stamp'; exception when insufficient_privilege then null; end;
  begin perform token from public.passes; assert false, 'pass tokens readable'; exception when insufficient_privilege then null; end;
  begin perform 1 from public.staff_secrets; assert false, 'pin hashes readable'; exception when insufficient_privilege then null; end;
  begin update public.businesses set status = 'active'; assert false, 'status writable'; exception when insufficient_privilege then null; end;
  begin insert into public.platform_admins values (u2); assert false, 'self-made admin'; exception when insufficient_privilege then null; end;
  begin update public.subscriptions set period_ends_at = now() + interval '9 years'; assert false, 'free subscription'; exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  assert (select count(*) from public.member_list) = 2 and public.report(b1, current_date - 30, current_date)->>'owed' is not null, 'owner A sees own members';
  perform set_config('request.jwt.claims', json_build_object('sub', u3, 'role', 'authenticated')::text, true);
  update public.cards set name = 'Manager edit' where id = c1; get diagnostics n = row_count; assert n = 0, 'manager without edit';
  assert (select count(*) from public.subscriptions) = 0, 'manager sees billing';
  begin perform public.report(b1, current_date - 30, current_date); assert false, 'manager without reports'; exception when raise_exception then assert sqlerrm = 'FORBIDDEN', sqlerrm; end;
  set local role anon;
  begin perform 1 from public.businesses; assert false, 'anon can read'; exception when insufficient_privilege then null; end;
  reset role;
  -- a branch location needs both numbers, in range
  begin update public.branches set latitude = 33.7 where id = br; assert false, 'half a location'; exception when check_violation then null; end;
  begin update public.branches set latitude = 133, longitude = 73 where id = br; assert false, 'impossible location'; exception when check_violation then null; end;
  update public.branches set latitude = 33.72, longitude = 73.05 where id = br;
  -- removing a person
  perform public.remove_member((select id from public.memberships where customer_id = cu2));
  assert not exists (select 1 from public.customers where id = cu2), 'person removed';
  raise exception 'ALL_PASSED';
end $$;
