-- Where each branch is, so wallet cards can appear when a customer is nearby. Both numbers or neither.
alter table public.branches
  add column latitude double precision,
  add column longitude double precision,
  add constraint branch_location check (
    (latitude is null and longitude is null)
    or (latitude is not null and longitude is not null and latitude between -90 and 90 and longitude between -180 and 180)
  );
grant insert (latitude, longitude), update (latitude, longitude) on public.branches to authenticated;
