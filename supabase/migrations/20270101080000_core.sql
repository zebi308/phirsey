-- PhirSay core schema. Every table has RLS on. The browser never writes stamps,
-- rewards, subscriptions or messages directly: those go through functions that
-- only the server (service_role) can run.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- ---------- tables ----------
create table public.platform_admins (user_id uuid primary key references auth.users on delete cascade, created_at timestamptz not null default now());

create table public.platform_settings (
  id boolean primary key default true check (id),
  support_email text, support_phone text,
  payment_instructions text not null default '',
  cron_url text, cron_secret text,
  updated_at timestamptz not null default now()
);
insert into public.platform_settings default values;

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,48}[a-z0-9])$'),
  category text not null default 'other' check (category in ('coffee','cafe','restaurant','fast-food','bakery','dessert','ice-cream','juice','salon','retail','other')),
  phone text, website text, instagram text, about text check (char_length(about) <= 400),
  area text, logo_path text,
  timezone text not null default 'Asia/Karachi',
  status text not null default 'pending' check (status in ('pending','active','suspended','closed')),
  listed boolean not null default true,
  signup_note text,
  created_at timestamptz not null default now(), approved_at timestamptz
);

create table public.business_members (
  business_id uuid not null references public.businesses on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  name text not null, email text not null,
  role text not null check (role in ('owner','manager')),
  can_edit boolean not null default false,
  can_reports boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);
create index on public.business_members (user_id);

create table public.subscriptions (
  business_id uuid primary key references public.businesses on delete cascade,
  plan text not null default 'growth' check (plan in ('starter','growth')),
  billing text not null default 'monthly' check (billing in ('monthly','annual')),
  trial_ends_at timestamptz, period_ends_at timestamptz,
  setup_paid boolean not null default false,
  updated_at timestamptz not null default now()
);

create sequence public.invoice_number start 1001;
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  number bigint not null unique default nextval('public.invoice_number'),
  business_id uuid not null references public.businesses on delete cascade,
  plan text not null check (plan in ('starter','growth')),
  billing text not null check (billing in ('monthly','annual')),
  branches int not null check (branches > 0),
  plan_amount int not null check (plan_amount >= 0), setup_amount int not null default 0 check (setup_amount >= 0),
  status text not null default 'open' check (status in ('open','submitted','paid','void')),
  reference text, submitted_at timestamptz, paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.invoices (business_id, created_at desc);
create unique index one_open_invoice on public.invoices (business_id) where status in ('open','submitted');

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 60),
  address text, active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, business_id)
);
create index on public.branches (business_id);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  type text not null check (type in ('stamp','points','coupon')),
  name text not null check (char_length(trim(name)) between 2 and 60),
  status text not null default 'draft' check (status in ('draft','live','archived')),
  tone text not null default 'burgundy' check (tone in ('burgundy','ink','silver')),
  icon text not null default 'coffee' check (icon in ('coffee','cafe','restaurant','fast-food','bakery','dessert','ice-cream','juice','salon','retail','other')),
  description text check (char_length(description) <= 200),
  terms text check (char_length(terms) <= 600),
  goal int check (goal between 2 and 20),
  start_stamps int not null default 0 check (start_stamps >= 0),
  reward text check (char_length(reward) <= 80),
  reward_days int check (reward_days between 1 and 365),
  rupees_per_point int check (rupees_per_point between 1 and 100000),
  levels jsonb not null default '[]',
  use_limit int check (use_limit between 1 and 50),
  valid_until date,
  birthday_reward text check (char_length(birthday_reward) <= 80),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, business_id),
  check (type <> 'stamp' or (goal is not null and reward is not null and start_stamps < goal)),
  check (type <> 'points' or (rupees_per_point is not null and jsonb_array_length(levels) between 1 and 6)),
  check (type <> 'coupon' or (reward is not null and use_limit is not null))
);
create index on public.cards (business_id);

create table public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  card_id uuid not null, branch_id uuid,
  code text not null unique default encode(extensions.gen_random_bytes(5), 'hex'),
  label text not null check (char_length(trim(label)) between 1 and 40),
  scans int not null default 0, last_scan_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (card_id, business_id) references public.cards (id, business_id) on delete cascade,
  foreign key (branch_id, business_id) references public.branches (id, business_id) on delete set null (branch_id)
);
create index on public.qr_codes (business_id);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  phone text unique, name text not null check (char_length(trim(name)) between 2 and 80),
  birthday date, created_at timestamptz not null default now()
);
create table public.customer_secrets (
  customer_id uuid primary key references public.customers on delete cascade,
  pin_hash text not null, failed int not null default 0, locked_until timestamptz
);
create table public.customer_sessions (
  token_hash text primary key, customer_id uuid not null references public.customers on delete cascade,
  created_at timestamptz not null default now(), expires_at timestamptz not null
);
create index on public.customer_sessions (customer_id);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  customer_id uuid not null references public.customers on delete cascade,
  branch_id uuid references public.branches on delete set null,
  offers_consent boolean not null default false, consent_at timestamptz,
  tags text[] not null default '{}', note text check (char_length(note) <= 500),
  visits int not null default 0, last_visit_at timestamptz,
  joined_at timestamptz not null default now(),
  unique (business_id, customer_id)
);
create index on public.memberships (business_id, joined_at desc);
create index on public.memberships (customer_id);

create table public.passes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  card_id uuid not null references public.cards on delete cascade,
  customer_id uuid not null references public.customers on delete cascade,
  membership_id uuid not null references public.memberships on delete cascade,
  code text not null,
  token text not null unique default encode(extensions.gen_random_bytes(16), 'hex'),
  scan_token text not null unique default encode(extensions.gen_random_bytes(12), 'hex'),
  apple_auth text not null default encode(extensions.gen_random_bytes(16), 'hex'),
  google_saved boolean not null default false,
  stamps int not null default 0 check (stamps >= 0),
  points int not null default 0 check (points >= 0),
  uses int not null default 0 check (uses >= 0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (business_id, code), unique (card_id, customer_id)
);
create index on public.passes (membership_id);
create index on public.passes (customer_id);

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 60),
  job text, can_stamp boolean not null default true, can_redeem boolean not null default false,
  active boolean not null default true, created_at timestamptz not null default now()
);
create index on public.staff (business_id);
create table public.staff_secrets (
  staff_id uuid primary key references public.staff on delete cascade,
  pin_hash text not null, failed int not null default 0, locked_until timestamptz
);
create table public.till_devices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  branch_id uuid references public.branches on delete set null,
  name text not null check (char_length(trim(name)) between 2 and 60),
  staff_id uuid references public.staff on delete set null, staff_until timestamptz,
  last_seen_at timestamptz, revoked_at timestamptz, created_at timestamptz not null default now()
);
create index on public.till_devices (business_id);
create table public.till_secrets (device_id uuid primary key references public.till_devices on delete cascade, token_hash text not null unique);

create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  card_id uuid not null references public.cards on delete cascade,
  pass_id uuid not null references public.passes on delete cascade,
  customer_id uuid not null references public.customers on delete cascade,
  title text not null, source text not null check (source in ('card','points','birthday','gift')),
  status text not null default 'ready' check (status in ('ready','redeemed','expired','void')),
  points_cost int not null default 0,
  earned_at timestamptz not null default now(), expires_at timestamptz, redeemed_at timestamptz
);
create index on public.rewards (pass_id, status);
create index on public.rewards (business_id, status);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  card_id uuid not null references public.cards on delete cascade,
  pass_id uuid not null references public.passes on delete cascade,
  customer_id uuid not null references public.customers on delete cascade,
  branch_id uuid references public.branches on delete set null,
  staff_id uuid references public.staff on delete set null,
  user_id uuid references auth.users on delete set null,
  kind text not null check (kind in ('stamp','points','redeem','coupon')),
  stamps_delta int not null default 0, points_delta int not null default 0,
  amount numeric(12,2), reward_id uuid references public.rewards on delete set null,
  note text, local_day date not null,
  created_at timestamptz not null default clock_timestamp(),
  undone_at timestamptz
);
create index on public.transactions (business_id, created_at desc);
create index on public.transactions (pass_id, created_at desc);
create index on public.transactions (customer_id, business_id);
-- The promise on the website: one stamp per customer, per business, per day.
create unique index one_stamp_a_day on public.transactions (business_id, customer_id, local_day) where kind = 'stamp' and undone_at is null;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  kind text not null default 'manual' check (kind in ('manual','welcome','almost','reward','birthday','winback')),
  body text not null check (char_length(trim(body)) between 1 and 150),
  audience jsonb not null default '{"type":"all"}',
  status text not null default 'scheduled' check (status in ('scheduled','sent','cancelled')),
  scheduled_at timestamptz not null default now(), sent_at timestamptz,
  recipients int not null default 0, local_day date,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index on public.messages (business_id, created_at desc);
create unique index one_auto_message_row on public.messages (business_id, kind, local_day) where kind <> 'manual';
create table public.message_recipients (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages on delete cascade,
  business_id uuid not null references public.businesses on delete cascade,
  membership_id uuid not null references public.memberships on delete cascade,
  body text not null, dedupe_key text unique,
  created_at timestamptz not null default now(),
  push_status text not null default 'pending' check (push_status in ('pending','sent','none')), pushed_at timestamptz, seen_at timestamptz
);
create index on public.message_recipients (membership_id, created_at desc);
create index on public.message_recipients (message_id);
create index on public.message_recipients (created_at) where push_status = 'pending';

create table public.automations (
  business_id uuid not null references public.businesses on delete cascade,
  kind text not null check (kind in ('welcome','almost','reward','birthday','winback')),
  enabled boolean not null default false, enabled_at timestamptz,
  body text not null check (char_length(trim(body)) between 1 and 150),
  days int not null default 30 check (days between 7 and 365),
  primary key (business_id, kind)
);

create table public.push_subscriptions (
  endpoint text primary key, customer_id uuid not null references public.customers on delete cascade,
  p256dh text not null, auth text not null, created_at timestamptz not null default now()
);
create index on public.push_subscriptions (customer_id);
create table public.apple_registrations (
  device_id text not null, pass_id uuid not null references public.passes on delete cascade,
  push_token text not null, created_at timestamptz not null default now(), primary key (device_id, pass_id)
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  business_id uuid references public.businesses on delete cascade,
  actor text not null, action text not null, detail text, created_at timestamptz not null default now()
);
create index on public.audit_log (business_id, created_at desc);
create table public.rate_limits (key text primary key, hits int not null, resets_at timestamptz not null);

-- ---------- access helpers ----------
create function private.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.platform_admins where user_id = (select auth.uid())) $$;
create function private.my_businesses() returns setof uuid language sql stable security definer set search_path = '' as
$$ select business_id from public.business_members where user_id = (select auth.uid()) $$;
create function private.my_editable() returns setof uuid language sql stable security definer set search_path = '' as
$$ select business_id from public.business_members where user_id = (select auth.uid()) and (role = 'owner' or can_edit) $$;
create function private.my_owned() returns setof uuid language sql stable security definer set search_path = '' as
$$ select business_id from public.business_members where user_id = (select auth.uid()) and role = 'owner' $$;
create function private.can_report(b uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select private.is_admin() or exists (select 1 from public.business_members where user_id = (select auth.uid()) and business_id = b and (role = 'owner' or can_reports)) $$;

-- trial | paid | grace | expired | pending | suspended | closed
create function private.access_state(b uuid) returns text language sql stable security definer set search_path = '' as $$
  select case when z.status <> 'active' then z.status
    when s.period_ends_at > now() then 'paid'
    when s.trial_ends_at > now() then 'trial'
    when s.period_ends_at + interval '7 days' > now() then 'grace'
    else 'expired' end
  from public.businesses z join public.subscriptions s on s.business_id = z.id where z.id = b $$;
create function private.is_open(b uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select coalesce(private.access_state(b) in ('paid','trial','grace'), false) $$;
create function private.plan(b uuid) returns text language sql stable security definer set search_path = '' as
$$ select plan from public.subscriptions where business_id = b $$;
create function private.today(b uuid) returns date language sql stable security definer set search_path = '' as
$$ select (now() at time zone timezone)::date from public.businesses where id = b $$;
revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated, service_role;

-- ---------- plan limits ----------
create function private.enforce_branch_limit() returns trigger language plpgsql security definer set search_path = '' as $$
declare allowed int; used int;
begin
  if not new.active then return new; end if;
  perform 1 from public.subscriptions where business_id = new.business_id for update;
  allowed := case private.plan(new.business_id) when 'starter' then 2 else 5 end;
  select count(*) into used from public.branches where business_id = new.business_id and active and id <> new.id;
  if used >= allowed then raise exception 'BRANCH_LIMIT'; end if;
  return new;
end $$;
create trigger branch_limit before insert or update of active on public.branches for each row execute function private.enforce_branch_limit();

create function private.enforce_card_rules() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' and new.type <> old.type then raise exception 'CARD_TYPE_FIXED'; end if;
  if new.type = 'coupon' and new.status = 'live' and private.plan(new.business_id) = 'starter'
     and (tg_op = 'INSERT' or old.status <> 'live') then raise exception 'PLAN_COUPON'; end if;
  return new;
end $$;
create trigger card_rules before insert or update on public.cards for each row execute function private.enforce_card_rules();

create function private.keep_used_cards() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.passes where card_id = old.id) and exists (select 1 from public.businesses where id = old.business_id) then raise exception 'CARD_HAS_MEMBERS'; end if;
  return old;
end $$;
create trigger card_delete before delete on public.cards for each row execute function private.keep_used_cards();

-- ---------- row level security ----------
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
revoke all on all sequences in schema public from anon, authenticated;
grant usage on all sequences in schema public to service_role;

grant select on public.businesses, public.business_members, public.subscriptions, public.invoices, public.branches, public.cards, public.qr_codes,
  public.customers, public.memberships, public.staff, public.till_devices, public.rewards, public.transactions, public.messages,
  public.message_recipients, public.automations, public.audit_log, public.platform_admins to authenticated;
-- Wallet and card secrets stay on the server.
grant select (id, business_id, card_id, customer_id, membership_id, code, stamps, points, uses, created_at, updated_at) on public.passes to authenticated;
grant update (name, category, phone, website, instagram, about, area, logo_path, listed, slug) on public.businesses to authenticated;
grant insert (business_id, name, address, active), update (name, address, active), delete on public.branches to authenticated;
grant insert, update, delete on public.cards to authenticated;
grant insert (business_id, card_id, branch_id, label), update (card_id, branch_id, label), delete on public.qr_codes to authenticated;
grant update (tags, note) on public.memberships to authenticated;
grant update (name, job, can_stamp, can_redeem, active), delete on public.staff to authenticated;
grant update (revoked_at) on public.till_devices to authenticated;
grant update (enabled, enabled_at, body, days) on public.automations to authenticated;

create policy read_self on public.platform_admins for select to authenticated using (user_id = (select auth.uid()));
create policy read on public.businesses for select to authenticated using (id in (select private.my_businesses()) or (select private.is_admin()));
create policy edit on public.businesses for update to authenticated using (id in (select private.my_owned())) with check (id in (select private.my_owned()));
do $$ declare t text; begin
  foreach t in array array['business_members','branches','cards','qr_codes','memberships','passes','staff','till_devices','rewards','transactions','messages','message_recipients','automations'] loop
    execute format('create policy read on public.%I for select to authenticated using (business_id in (select private.my_businesses()) or (select private.is_admin()))', t);
  end loop;
  foreach t in array array['subscriptions','invoices','audit_log'] loop
    execute format('create policy read on public.%I for select to authenticated using (business_id in (select private.my_owned()) or (select private.is_admin()))', t);
  end loop;
  foreach t in array array['cards','qr_codes'] loop
    execute format('create policy add on public.%I for insert to authenticated with check (business_id in (select private.my_editable()))', t);
    execute format('create policy edit on public.%I for update to authenticated using (business_id in (select private.my_editable())) with check (business_id in (select private.my_editable()))', t);
    execute format('create policy remove on public.%I for delete to authenticated using (business_id in (select private.my_editable()))', t);
  end loop;
  execute 'create policy add on public.branches for insert to authenticated with check (business_id in (select private.my_owned()))';
  foreach t in array array['branches','staff'] loop
    execute format('create policy edit on public.%I for update to authenticated using (business_id in (select private.my_owned())) with check (business_id in (select private.my_owned()))', t);
    execute format('create policy remove on public.%I for delete to authenticated using (business_id in (select private.my_owned()))', t);
  end loop;
  execute 'create policy edit on public.till_devices for update to authenticated using (business_id in (select private.my_owned())) with check (business_id in (select private.my_owned()))';
  execute 'create policy edit on public.automations for update to authenticated using (business_id in (select private.my_editable())) with check (business_id in (select private.my_editable()))';
  execute 'create policy edit on public.memberships for update to authenticated using (business_id in (select private.my_businesses())) with check (business_id in (select private.my_businesses()))';
end $$;
create policy read on public.customers for select to authenticated using (
  (select private.is_admin()) or exists (select 1 from public.memberships m where m.customer_id = customers.id and m.business_id in (select private.my_businesses())));

-- ---------- logos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 1048576, array['image/png','image/jpeg','image/webp']) on conflict (id) do nothing;
create policy "owners read logos" on storage.objects for select to authenticated using (bucket_id = 'logos' and (storage.foldername(name))[1] in (select x::text from private.my_owned() x));
create policy "owners add logos" on storage.objects for insert to authenticated with check (bucket_id = 'logos' and (storage.foldername(name))[1] in (select x::text from private.my_owned() x));
create policy "owners remove logos" on storage.objects for delete to authenticated using (bucket_id = 'logos' and (storage.foldername(name))[1] in (select x::text from private.my_owned() x));
