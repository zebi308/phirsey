-- Business logic. Errors are short codes that the app turns into plain sentences.

-- ---------- registration ----------
create function public.register_business(p_user uuid, p_contact text, p_email text, p_name text, p_slug text, p_category text, p_phone text, p_plan text, p_billing text, p_note text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare b uuid; c uuid; br uuid; r text; cat text := coalesce(nullif(p_category, ''), 'other'); s text := p_slug; n int := 1;
begin
  while exists (select 1 from public.businesses where slug = s) loop n := n + 1; s := left(p_slug, 44) || '-' || n; end loop;
  insert into public.businesses (name, slug, category, phone, signup_note) values (trim(p_name), s, cat, p_phone, p_note) returning id into b;
  insert into public.business_members (business_id, user_id, name, email, role, can_edit, can_reports) values (b, p_user, trim(p_contact), lower(p_email), 'owner', true, true);
  insert into public.subscriptions (business_id, plan, billing) values (b, coalesce(p_plan, 'growth'), coalesce(p_billing, 'monthly'));
  insert into public.branches (business_id, name) values (b, 'Main branch') returning id into br;
  r := case cat when 'coffee' then 'One free coffee' when 'cafe' then 'One free breakfast' when 'restaurant' then 'One free main course' when 'fast-food' then 'One free burger'
    when 'bakery' then 'One free bakery item' when 'dessert' then 'One free dessert' when 'ice-cream' then 'One free scoop' when 'juice' then 'One free juice'
    when 'salon' then 'One free blow-dry' when 'retail' then 'Rs 500 off' else 'One free gift' end;
  insert into public.cards (business_id, type, name, status, icon, goal, reward, description)
    values (b, 'stamp', left(trim(p_name) || ' card', 60), 'live', cat, 8, r, 'Collect a stamp on each visit. Fill the card to unlock your reward.') returning id into c;
  insert into public.qr_codes (business_id, card_id, branch_id, label) values (b, c, br, 'Counter');
  insert into public.automations (business_id, kind, body, days) values
    (b, 'welcome', 'Welcome, {first_name}! Show your card on each visit to {business} to collect stamps.', 30),
    (b, 'almost', '{first_name}, just one more stamp to {reward}. Phir zaroor aana!', 30),
    (b, 'reward', '{first_name}, your reward is waiting: {reward}. Come and enjoy it.', 30),
    (b, 'birthday', 'Happy birthday, {first_name}! With love from everyone at {business}.', 30),
    (b, 'winback', 'We miss you, {first_name}. Your card at {business} is still waiting for you.', 30);
  insert into public.audit_log (business_id, actor, action) values (b, trim(p_contact), 'Business registered');
  return b;
end $$;

create function public.approve_business(p_business uuid, p_actor text) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.businesses set status = 'active', approved_at = coalesce(approved_at, now()) where id = p_business;
  update public.subscriptions set trial_ends_at = coalesce(trial_ends_at, now() + interval '14 days'), updated_at = now() where business_id = p_business;
  insert into public.audit_log (business_id, actor, action) values (p_business, p_actor, 'Business approved');
end $$;

create function public.mark_invoice_paid(p_invoice uuid, p_actor text) returns void language plpgsql security definer set search_path = '' as $$
declare i public.invoices; start_at timestamptz;
begin
  select * into i from public.invoices where id = p_invoice for update;
  if i.id is null or i.status not in ('open','submitted') then raise exception 'INVOICE_CLOSED'; end if;
  update public.invoices set status = 'paid', paid_at = now() where id = i.id;
  select greatest(now(), coalesce(period_ends_at, now()), coalesce(trial_ends_at, now())) into start_at from public.subscriptions where business_id = i.business_id for update;
  update public.subscriptions set plan = i.plan, billing = i.billing, setup_paid = setup_paid or i.setup_amount > 0, updated_at = now(),
    period_ends_at = start_at + case i.billing when 'annual' then interval '1 year' else interval '1 month' end where business_id = i.business_id;
  insert into public.audit_log (business_id, actor, action, detail) values (i.business_id, p_actor, 'Payment confirmed', 'Invoice ' || i.number);
end $$;

-- ---------- customers ----------
create function private.new_code(b uuid) returns text language plpgsql security definer set search_path = '' as $$
declare a text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; x bytea; c text;
begin
  loop
    x := extensions.gen_random_bytes(6);
    select string_agg(substr(a, get_byte(x, i) % 32 + 1, 1), '' order by i) into c from generate_series(0, 5) i;
    if not exists (select 1 from public.passes where business_id = b and code = c) then return c; end if;
  end loop;
end $$;

create function public.create_customer(p_phone text, p_name text, p_birthday date, p_pin text) returns uuid language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  if p_pin !~ '^\d{4}$' then raise exception 'PIN_FORMAT'; end if;
  insert into public.customers (phone, name, birthday) values (p_phone, trim(p_name), p_birthday) on conflict (phone) do nothing returning id into c;
  if c is null then raise exception 'PHONE_TAKEN'; end if;
  insert into public.customer_secrets (customer_id, pin_hash) values (c, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)));
  return c;
end $$;

-- Returns the customer id, or null when the number or PIN is wrong. Five wrong PINs lock the number for 15 minutes.
create function public.check_customer_pin(p_phone text, p_pin text) returns uuid language plpgsql security definer set search_path = '' as $$
declare s public.customer_secrets;
begin
  select x.* into s from public.customer_secrets x join public.customers c on c.id = x.customer_id where c.phone = p_phone for update of x;
  if s.customer_id is null then return null; end if;
  if s.locked_until > now() then raise exception 'PIN_LOCKED'; end if;
  if s.pin_hash = extensions.crypt(p_pin, s.pin_hash) then
    update public.customer_secrets set failed = 0, locked_until = null where customer_id = s.customer_id; return s.customer_id;
  end if;
  update public.customer_secrets set failed = case when failed >= 4 then 0 else failed + 1 end, locked_until = case when failed >= 4 then now() + interval '15 minutes' end where customer_id = s.customer_id;
  return null;
end $$;
create function public.set_customer_pin(p_customer uuid, p_pin text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_pin !~ '^\d{4}$' then raise exception 'PIN_FORMAT'; end if;
  insert into public.customer_secrets (customer_id, pin_hash) values (p_customer, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)))
    on conflict (customer_id) do update set pin_hash = excluded.pin_hash, failed = 0, locked_until = null;
  delete from public.customer_sessions where customer_id = p_customer;
end $$;

create function public.join_card(p_customer uuid, p_card uuid, p_branch uuid, p_consent boolean) returns text language plpgsql security definer set search_path = '' as $$
declare c public.cards; m uuid; t text;
begin
  select * into c from public.cards where id = p_card;
  select p.token into t from public.passes p where p.card_id = p_card and p.customer_id = p_customer;
  if t is not null then return t; end if;
  if c.id is null or c.status <> 'live' or (c.valid_until is not null and c.valid_until < private.today(c.business_id)) then raise exception 'CARD_CLOSED'; end if;
  if not private.is_open(c.business_id) then raise exception 'BUSINESS_CLOSED'; end if;
  insert into public.memberships (business_id, customer_id, branch_id, offers_consent, consent_at)
    values (c.business_id, p_customer, (select id from public.branches where id = p_branch and business_id = c.business_id), p_consent, case when p_consent then now() end)
    on conflict (business_id, customer_id) do update set offers_consent = public.memberships.offers_consent or excluded.offers_consent,
      consent_at = case when excluded.offers_consent and not public.memberships.offers_consent then now() else public.memberships.consent_at end returning id into m;
  insert into public.passes (business_id, card_id, customer_id, membership_id, code, stamps)
    values (c.business_id, c.id, p_customer, m, private.new_code(c.business_id), case when c.type = 'stamp' then c.start_stamps else 0 end)
    on conflict (card_id, customer_id) do update set updated_at = now() returning token into t;
  return t;
end $$;

-- ---------- staff ----------
create function public.save_staff(p_business uuid, p_staff uuid, p_name text, p_job text, p_stamp boolean, p_redeem boolean, p_pin text) returns uuid language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  if p_pin is not null and p_pin !~ '^\d{4}$' then raise exception 'PIN_FORMAT'; end if;
  if p_staff is null then
    if p_pin is null then raise exception 'PIN_FORMAT'; end if;
    insert into public.staff (business_id, name, job, can_stamp, can_redeem) values (p_business, trim(p_name), p_job, p_stamp, p_redeem) returning id into s;
  else
    update public.staff set name = trim(p_name), job = p_job, can_stamp = p_stamp, can_redeem = p_redeem where id = p_staff and business_id = p_business returning id into s;
    if s is null then raise exception 'NOT_FOUND'; end if;
  end if;
  if p_pin is not null then
    insert into public.staff_secrets (staff_id, pin_hash) values (s, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)))
      on conflict (staff_id) do update set pin_hash = excluded.pin_hash, failed = 0, locked_until = null;
    update public.till_devices set staff_id = null, staff_until = null where staff_id = s;
  end if;
  return s;
end $$;
create function public.till_sign_in(p_device uuid, p_staff uuid, p_pin text) returns boolean language plpgsql security definer set search_path = '' as $$
declare s public.staff_secrets;
begin
  select x.* into s from public.staff_secrets x join public.staff f on f.id = x.staff_id join public.till_devices d on d.business_id = f.business_id
    where x.staff_id = p_staff and f.active and d.id = p_device and d.revoked_at is null for update of x;
  if s.staff_id is null then return false; end if;
  if s.locked_until > now() then raise exception 'PIN_LOCKED'; end if;
  if s.pin_hash <> extensions.crypt(p_pin, s.pin_hash) then
    update public.staff_secrets set failed = case when failed >= 4 then 0 else failed + 1 end, locked_until = case when failed >= 4 then now() + interval '15 minutes' end where staff_id = p_staff;
    return false;
  end if;
  update public.staff_secrets set failed = 0, locked_until = null where staff_id = p_staff;
  update public.till_devices set staff_id = p_staff, staff_until = now() + interval '12 hours', last_seen_at = now() where id = p_device;
  return true;
end $$;

-- ---------- the till ----------
create function private.refresh_membership(m uuid) returns void language sql security definer set search_path = '' as $$
  update public.memberships x set (visits, last_visit_at) = (
    select count(distinct t.local_day), max(t.created_at) from public.transactions t
    where t.business_id = x.business_id and t.customer_id = x.customer_id and t.undone_at is null and t.kind <> 'redeem')
  where x.id = m $$;

create function private.lock_pass(p_pass uuid, p_type text) returns public.passes language plpgsql security definer set search_path = '' as $$
declare p public.passes; c public.cards;
begin
  select * into p from public.passes where id = p_pass for update;
  if p.id is null then raise exception 'NOT_FOUND'; end if;
  select * into c from public.cards where id = p.card_id;
  if p_type is not null and c.type <> p_type then raise exception 'WRONG_TYPE'; end if;
  if not private.is_open(p.business_id) then raise exception 'BUSINESS_CLOSED'; end if;
  return p;
end $$;

create function public.add_stamp(p_pass uuid, p_branch uuid, p_staff uuid, p_user uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.passes; c public.cards; r uuid; total int;
begin
  p := private.lock_pass(p_pass, 'stamp');
  select * into c from public.cards where id = p.card_id;
  total := p.stamps + 1;
  if total >= c.goal then
    insert into public.rewards (business_id, card_id, pass_id, customer_id, title, source, expires_at)
      values (p.business_id, c.id, p.id, p.customer_id, c.reward, 'card', now() + make_interval(days => c.reward_days)) returning id into r;
  end if;
  begin
    insert into public.transactions (business_id, card_id, pass_id, customer_id, branch_id, staff_id, user_id, kind, stamps_delta, reward_id, local_day)
      values (p.business_id, c.id, p.id, p.customer_id, p_branch, p_staff, p_user, 'stamp', case when r is null then 1 else 1 - c.goal end, r, private.today(p.business_id));
  exception when unique_violation then raise exception 'STAMPED_TODAY'; end;
  update public.passes set stamps = case when r is null then total else greatest(total - c.goal, 0) end, updated_at = now() where id = p.id;
  perform private.refresh_membership(p.membership_id);
  return jsonb_build_object('reward', case when r is null then null else c.reward end);
end $$;

create function public.add_points(p_pass uuid, p_amount numeric, p_branch uuid, p_staff uuid, p_user uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.passes; c public.cards; n int;
begin
  p := private.lock_pass(p_pass, 'points');
  select * into c from public.cards where id = p.card_id;
  if p_amount is null or p_amount <= 0 or p_amount > 1000000 then raise exception 'BAD_AMOUNT'; end if;
  n := floor(p_amount / c.rupees_per_point);
  if n < 1 then raise exception 'AMOUNT_TOO_SMALL'; end if;
  if exists (select 1 from public.transactions where pass_id = p.id and kind = 'points' and undone_at is null and amount = p_amount and created_at > now() - interval '30 seconds') then raise exception 'JUST_ADDED'; end if;
  insert into public.transactions (business_id, card_id, pass_id, customer_id, branch_id, staff_id, user_id, kind, points_delta, amount, local_day)
    values (p.business_id, c.id, p.id, p.customer_id, p_branch, p_staff, p_user, 'points', n, p_amount, private.today(p.business_id));
  update public.passes set points = points + n, updated_at = now() where id = p.id;
  perform private.refresh_membership(p.membership_id);
  return jsonb_build_object('points', n);
end $$;

create function public.use_coupon(p_pass uuid, p_branch uuid, p_staff uuid, p_user uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.passes; c public.cards;
begin
  p := private.lock_pass(p_pass, 'coupon');
  select * into c from public.cards where id = p.card_id;
  if c.valid_until is not null and c.valid_until < private.today(p.business_id) then raise exception 'COUPON_EXPIRED'; end if;
  if p.uses >= c.use_limit then raise exception 'COUPON_USED'; end if;
  if exists (select 1 from public.transactions where pass_id = p.id and kind = 'coupon' and undone_at is null and created_at > now() - interval '30 seconds') then raise exception 'JUST_ADDED'; end if;
  insert into public.transactions (business_id, card_id, pass_id, customer_id, branch_id, staff_id, user_id, kind, note, local_day)
    values (p.business_id, c.id, p.id, p.customer_id, p_branch, p_staff, p_user, 'coupon', c.reward, private.today(p.business_id));
  update public.passes set uses = uses + 1, updated_at = now() where id = p.id;
  perform private.refresh_membership(p.membership_id);
  return jsonb_build_object('left', c.use_limit - p.uses - 1);
end $$;

create function public.redeem_reward(p_reward uuid, p_branch uuid, p_staff uuid, p_user uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.rewards; p public.passes;
begin
  select * into r from public.rewards where id = p_reward;
  if r.id is null then raise exception 'NOT_FOUND'; end if;
  p := private.lock_pass(r.pass_id, null);
  select * into r from public.rewards where id = p_reward for update;
  if r.status <> 'ready' then raise exception 'REWARD_USED'; end if;
  if r.expires_at < now() then raise exception 'REWARD_EXPIRED'; end if;
  update public.rewards set status = 'redeemed', redeemed_at = now() where id = r.id;
  insert into public.transactions (business_id, card_id, pass_id, customer_id, branch_id, staff_id, user_id, kind, reward_id, note, local_day)
    values (r.business_id, r.card_id, r.pass_id, r.customer_id, p_branch, p_staff, p_user, 'redeem', r.id, r.title, private.today(r.business_id));
  update public.passes set updated_at = now() where id = r.pass_id;
  return jsonb_build_object('title', r.title);
end $$;

create function public.redeem_points(p_pass uuid, p_points int, p_branch uuid, p_staff uuid, p_user uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.passes; lvl jsonb; r uuid;
begin
  p := private.lock_pass(p_pass, 'points');
  select l into lvl from public.cards c, jsonb_array_elements(c.levels) l where c.id = p.card_id and (l->>'points')::int = p_points limit 1;
  if lvl is null then raise exception 'NOT_FOUND'; end if;
  if p.points < p_points then raise exception 'NOT_ENOUGH_POINTS'; end if;
  insert into public.rewards (business_id, card_id, pass_id, customer_id, title, source, status, points_cost, redeemed_at)
    values (p.business_id, p.card_id, p.id, p.customer_id, lvl->>'reward', 'points', 'redeemed', p_points, now()) returning id into r;
  insert into public.transactions (business_id, card_id, pass_id, customer_id, branch_id, staff_id, user_id, kind, points_delta, reward_id, note, local_day)
    values (p.business_id, p.card_id, p.id, p.customer_id, p_branch, p_staff, p_user, 'redeem', -p_points, r, lvl->>'reward', private.today(p.business_id));
  update public.passes set points = points - p_points, updated_at = now() where id = p.id;
  return jsonb_build_object('title', lvl->>'reward');
end $$;

-- Only the newest action on a card can be undone, and only within 24 hours.
create function public.undo_last(p_pass uuid, p_transaction uuid) returns void language plpgsql security definer set search_path = '' as $$
declare p public.passes; t public.transactions; r public.rewards;
begin
  p := private.lock_pass(p_pass, null);
  select * into t from public.transactions where pass_id = p_pass and undone_at is null order by created_at desc limit 1;
  if t.id is null or t.id <> p_transaction then raise exception 'NOT_LATEST'; end if;
  if t.created_at < now() - interval '24 hours' then raise exception 'TOO_LATE'; end if;
  if t.reward_id is not null then select * into r from public.rewards where id = t.reward_id for update; end if;
  if t.kind in ('stamp','points') and p.points - t.points_delta < 0 then raise exception 'NOT_ENOUGH_POINTS'; end if;
  if t.kind = 'stamp' and r.id is not null then update public.rewards set status = 'void' where id = r.id; end if;
  if t.kind = 'redeem' and r.id is not null then
    update public.rewards set status = case when r.source = 'points' then 'void' else 'ready' end, redeemed_at = null where id = r.id;
  end if;
  update public.transactions set undone_at = now() where id = t.id;
  update public.passes set stamps = greatest(stamps - t.stamps_delta, 0), points = points - t.points_delta,
    uses = case when t.kind = 'coupon' then greatest(uses - 1, 0) else uses end, updated_at = now() where id = p.id;
  perform private.refresh_membership(p.membership_id);
end $$;

create function public.give_reward(p_pass uuid, p_title text) returns void language plpgsql security definer set search_path = '' as $$
declare p public.passes;
begin
  p := private.lock_pass(p_pass, null);
  insert into public.rewards (business_id, card_id, pass_id, customer_id, title, source) values (p.business_id, p.card_id, p.id, p.customer_id, left(trim(p_title), 80), 'gift');
  update public.passes set updated_at = now() where id = p.id;
end $$;

-- Removes this business's link to a person. The person disappears entirely once no business holds them.
create function public.remove_member(p_membership uuid) returns void language plpgsql security definer set search_path = '' as $$
declare m public.memberships;
begin
  delete from public.memberships where id = p_membership returning * into m;
  if m.id is null then raise exception 'NOT_FOUND'; end if;
  delete from public.transactions where business_id = m.business_id and customer_id = m.customer_id;
  if not exists (select 1 from public.memberships where customer_id = m.customer_id) then delete from public.customers where id = m.customer_id; end if;
end $$;

-- ---------- customer list ----------
create view public.member_list with (security_invoker = true) as
select m.id, m.business_id, m.customer_id, c.name, c.phone, c.birthday, m.offers_consent, m.tags, m.note, m.visits, m.last_visit_at, m.joined_at, m.branch_id,
  case when m.joined_at > now() - interval '30 days' then 'new'
    when m.last_visit_at > now() - interval '30 days' and m.visits >= 4 then 'regular'
    when m.last_visit_at > now() - interval '30 days' then 'active'
    when m.last_visit_at > now() - interval '90 days' then 'at_risk'
    else 'lost' end as segment,
  (select count(*) from public.rewards r where r.customer_id = m.customer_id and r.business_id = m.business_id and r.status = 'ready' and (r.expires_at is null or r.expires_at > now()))::int as rewards_ready
from public.memberships m join public.customers c on c.id = m.customer_id;
revoke all on public.member_list from anon, authenticated;
grant select on public.member_list to authenticated, service_role;

-- ---------- messages ----------
create function private.fill(body text, person text, business text, reward text) returns text language sql immutable set search_path = '' as
$$ select left(replace(replace(replace(body, '{first_name}', split_part(trim(person), ' ', 1)), '{business}', business), '{reward}', coalesce(reward, 'your reward')), 240) $$;

create function private.audience(b uuid, a jsonb) returns setof uuid language sql stable security definer set search_path = '' as $$
  select l.id from public.member_list l where l.business_id = b and l.offers_consent
    and case a->>'type' when 'all' then true when 'segment' then l.segment = a->>'value' when 'reward' then l.rewards_ready > 0
      when 'birthday' then extract(month from l.birthday) = extract(month from private.today(b))
      when 'card' then exists (select 1 from public.passes p where p.membership_id = l.id and p.card_id::text = a->>'value')
      when 'tag' then a->>'value' = any (l.tags) else false end
    and not exists (select 1 from public.message_recipients r where r.membership_id = l.id and r.created_at > now() - interval '12 hours') $$;
create function public.audience_count(p_business uuid, p_audience jsonb) returns int language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.role() <> 'service_role' and p_business not in (select private.my_businesses()) then raise exception 'FORBIDDEN'; end if;
  return (select count(*) from private.audience(p_business, p_audience));
end $$;

create function private.deliver(p_message uuid) returns int language plpgsql security definer set search_path = '' as $$
declare m public.messages; n int;
begin
  select * into m from public.messages where id = p_message and status = 'scheduled' for update;
  if m.id is null then return 0; end if;
  insert into public.message_recipients (message_id, business_id, membership_id, body)
    select m.id, m.business_id, l.id, private.fill(m.body, l.name, z.name, null) from private.audience(m.business_id, m.audience) a
    join public.member_list l on l.id = a join public.businesses z on z.id = m.business_id;
  get diagnostics n = row_count;
  update public.messages set status = 'sent', sent_at = now(), recipients = n where id = m.id;
  return n;
end $$;

create function public.send_message(p_business uuid, p_user uuid, p_body text, p_audience jsonb, p_at timestamptz) returns jsonb language plpgsql security definer set search_path = '' as $$
declare m uuid; day date;
begin
  if not private.is_open(p_business) then raise exception 'BUSINESS_CLOSED'; end if;
  perform 1 from public.subscriptions where business_id = p_business for update;
  if p_at is not null and private.plan(p_business) = 'starter' then raise exception 'PLAN_SCHEDULE'; end if;
  if p_at is not null and (p_at < now() or p_at > now() + interval '90 days') then raise exception 'BAD_TIME'; end if;
  select (coalesce(p_at, now()) at time zone timezone)::date into day from public.businesses where id = p_business;
  if (select count(*) from public.messages where business_id = p_business and kind = 'manual' and status <> 'cancelled' and local_day = day) >= 5 then raise exception 'DAILY_LIMIT'; end if;
  insert into public.messages (business_id, body, audience, scheduled_at, created_by, local_day) values (p_business, trim(p_body), p_audience, coalesce(p_at, now()), p_user, day) returning id into m;
  return jsonb_build_object('id', m, 'recipients', case when p_at is null then private.deliver(m) end);
end $$;

-- Runs every 10 minutes from pg_cron: expires rewards, sends due messages and automatic ones.
create function public.run_scheduled() returns jsonb language plpgsql security definer set search_path = '' as $$
declare z record; a record; x record; m uuid; h int; d date; sent int := 0; n int;
begin
  if not pg_try_advisory_xact_lock(74200001) then return '{"skipped":true}'; end if;
  update public.rewards set status = 'expired' where status = 'ready' and expires_at < now();
  delete from public.customer_sessions where expires_at < now();
  delete from public.rate_limits where resets_at < now();
  for x in select id from public.messages q where status = 'scheduled' and scheduled_at <= now() and private.is_open(q.business_id) loop sent := sent + private.deliver(x.id); end loop;
  for z in select id, name, timezone from public.businesses b where status = 'active' and private.is_open(b.id) loop
    h := extract(hour from now() at time zone z.timezone); d := (now() at time zone z.timezone)::date;
    continue when h < 9 or h >= 20;
    if h >= 10 and private.plan(z.id) = 'growth' then
      insert into public.rewards (business_id, card_id, pass_id, customer_id, title, source, expires_at)
        select p.business_id, p.card_id, p.id, p.customer_id, c.birthday_reward, 'birthday', now() + interval '14 days'
        from public.passes p join public.cards c on c.id = p.card_id join public.customers u on u.id = p.customer_id
        where p.business_id = z.id and c.status = 'live' and c.birthday_reward is not null
          and (to_char(u.birthday, 'MMDD') = to_char(d, 'MMDD') or (to_char(u.birthday, 'MMDD') = '0229' and to_char(d, 'MMDD') = '0228' and to_char(d + 1, 'MMDD') = '0301'))
          and not exists (select 1 from public.rewards r where r.pass_id = p.id and r.source = 'birthday' and r.earned_at > now() - interval '300 days');
    end if;
    for a in select * from public.automations where business_id = z.id and enabled order by array_position(array['birthday','reward','almost','welcome','winback'], kind) loop
      continue when a.kind in ('birthday','winback') and private.plan(z.id) <> 'growth';
      continue when a.kind in ('birthday','reward') and h < 10;
      continue when a.kind in ('almost','winback') and h < 11;
      m := null; n := 0;
      for x in
        select distinct on (q.membership_id) q.* from (
          select p.membership_id, 'welcome:' || p.membership_id as key, c.reward as reward from public.passes p join public.cards c on c.id = p.card_id
            where a.kind = 'welcome' and p.business_id = z.id and p.created_at between greatest(a.enabled_at, now() - interval '48 hours') and now() - interval '1 hour'
          union all
          select p.membership_id, 'almost:' || t.id, c.reward from public.passes p join public.cards c on c.id = p.card_id and c.type = 'stamp'
            join public.transactions t on t.pass_id = p.id and t.kind = 'stamp' and t.undone_at is null and t.local_day = d - 1
            where a.kind = 'almost' and p.business_id = z.id and p.stamps = c.goal - 1
          union all
          select p.membership_id, 'reward:' || r.id, r.title from public.rewards r join public.passes p on p.id = r.pass_id
            where a.kind = 'reward' and r.business_id = z.id and r.status = 'ready' and case when r.expires_at is null then r.earned_at < now() - interval '14 days' else r.expires_at < now() + interval '7 days' and r.earned_at < now() - interval '1 day' end
          union all
          select l.id, 'birthday:' || l.id || ':' || to_char(d, 'YYYY'), null from public.member_list l
            where a.kind = 'birthday' and l.business_id = z.id and to_char(l.birthday, 'MMDD') = to_char(d, 'MMDD')
          union all
          select l.id, 'winback:' || l.id || ':' || l.last_visit_at::date, null from public.member_list l
            where a.kind = 'winback' and l.business_id = z.id and l.last_visit_at between now() - make_interval(days => a.days + 7) and now() - make_interval(days => a.days)
        ) q join public.memberships g on g.id = q.membership_id and g.offers_consent
        where not exists (select 1 from public.message_recipients r where r.dedupe_key = q.key)
          and not exists (select 1 from public.message_recipients r join public.messages k on k.id = r.message_id where r.membership_id = q.membership_id and k.kind <> 'manual' and (r.created_at at time zone z.timezone)::date = d)
          and (a.kind = 'birthday' or not exists (select 1 from public.message_recipients r where r.membership_id = q.membership_id and r.created_at > now() - interval '12 hours'))
      loop
        if m is null then
          insert into public.messages (business_id, kind, body, audience, status, sent_at, local_day) values (z.id, a.kind, a.body, '{"type":"auto"}', 'sent', now(), d)
            on conflict (business_id, kind, local_day) where kind <> 'manual' do update set sent_at = now() returning id into m;
        end if;
        insert into public.message_recipients (message_id, business_id, membership_id, body, dedupe_key)
          select m, z.id, x.membership_id, private.fill(a.body, u.name, z.name, x.reward), x.key from public.memberships g join public.customers u on u.id = g.customer_id where g.id = x.membership_id
          on conflict do nothing;
        n := n + 1;
      end loop;
      if m is not null then update public.messages set recipients = recipients + n where id = m; sent := sent + n; end if;
    end loop;
  end loop;
  return jsonb_build_object('sent', sent);
end $$;

-- ---------- reports ----------
create function public.report(p_business uuid, p_from date, p_to date, p_branch uuid default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare tz text; prev date := p_from - (p_to - p_from + 1);
begin
  if not private.can_report(p_business) then raise exception 'FORBIDDEN'; end if;
  if p_to < p_from or p_to - p_from > 400 then raise exception 'BAD_RANGE'; end if;
  select timezone into tz from public.businesses where id = p_business;
  return (with t as (select * from public.transactions where business_id = p_business and undone_at is null and local_day between prev and p_to and (p_branch is null or branch_id = p_branch)),
    v as (select distinct customer_id, local_day from t where kind <> 'redeem'),
    j as (select (joined_at at time zone tz)::date as day from public.memberships where business_id = p_business and (p_branch is null or branch_id = p_branch)),
    days as (select generate_series(p_from, p_to, interval '1 day')::date as day)
  select jsonb_build_object(
    'visits', (select count(*) from v where local_day >= p_from), 'visits_before', (select count(*) from v where local_day < p_from),
    'active', (select count(distinct customer_id) from v where local_day >= p_from), 'active_before', (select count(distinct customer_id) from v where local_day < p_from),
    'joined', (select count(*) from j where day between p_from and p_to), 'joined_before', (select count(*) from j where day between prev and p_from - 1),
    'redeemed', (select count(*) from t where kind = 'redeem' and local_day >= p_from), 'redeemed_before', (select count(*) from t where kind = 'redeem' and local_day < p_from),
    'stamps', (select count(*) from t where kind = 'stamp' and local_day >= p_from),
    'spend', (select coalesce(sum(amount), 0) from t where kind = 'points' and local_day >= p_from),
    'returning', (select count(*) from (select customer_id from v where local_day >= p_from group by 1 having count(*) > 1) q),
    'daily', (select jsonb_agg(jsonb_build_object('day', d.day, 'visits', (select count(*) from v where local_day = d.day), 'joined', (select count(*) from j where j.day = d.day)) order by d.day) from days d),
    'hours', (select coalesce(jsonb_agg(q), '[]') from (select extract(isodow from created_at at time zone tz)::int as dow, extract(hour from created_at at time zone tz)::int as hour, count(*)::int as n from t where local_day >= p_from group by 1, 2) q),
    'cards', (select coalesce(jsonb_agg(q order by q.members desc), '[]') from (select c.id, c.name, c.type, c.status, (select count(*) from public.passes p where p.card_id = c.id)::int as members,
        (select count(distinct (customer_id, local_day)) from t where t.card_id = c.id and kind <> 'redeem' and local_day >= p_from)::int as visits, (select count(*) from t where t.card_id = c.id and kind = 'redeem' and local_day >= p_from)::int as redeemed
        from public.cards c where c.business_id = p_business) q),
    'owed', (select count(*) from public.rewards where business_id = p_business and status = 'ready' and (expires_at is null or expires_at > now())),
    'segments', (select coalesce(jsonb_object_agg(segment, n), '{}') from (select segment, count(*) n from public.member_list where business_id = p_business group by 1) q),
    'retention', (select coalesce(jsonb_agg(q order by q.month desc), '[]') from (select to_char(date_trunc('month', m.joined_at at time zone tz), 'YYYY-MM') as month, count(*)::int as joined, count(*) filter (where m.visits >= 2)::int as returned
        from public.memberships m where m.business_id = p_business and m.joined_at > now() - interval '6 months' group by 1) q)));
end $$;

-- ---------- small helpers ----------
create function public.hit_rate_limit(p_key text, p_max int, p_seconds int) returns boolean language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  insert into public.rate_limits as r (key, hits, resets_at) values (p_key, 1, now() + make_interval(secs => p_seconds))
    on conflict (key) do update set hits = case when r.resets_at < now() then 1 else r.hits + 1 end, resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end returning hits into n;
  return n <= p_max;
end $$;
create function public.count_scan(p_code text) returns void language sql security definer set search_path = '' as
$$ update public.qr_codes set scans = scans + 1, last_scan_at = now() where code = p_code $$;
create function public.business_access(p_business uuid) returns text language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.role() <> 'service_role' and p_business not in (select private.my_businesses()) and not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  return private.access_state(p_business);
end $$;

-- Lock every function down, then open the three that signed-in owners may call.
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public','private') and p.prokind = 'f'
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') loop
    execute format('revoke all on function %s from public, anon, authenticated', f); execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
grant execute on function public.report(uuid, date, date, uuid), public.audience_count(uuid, jsonb), public.business_access(uuid) to authenticated;
grant execute on function private.is_admin(), private.my_businesses(), private.my_editable(), private.my_owned() to authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
