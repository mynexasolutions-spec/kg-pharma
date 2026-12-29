-- My Work retail dispatch requests and admin-managed courier partners.
create table public.courier_partners (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  phone text not null default '',
  tracking_url text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.my_work_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  phone_digits text not null,
  address text not null default '',
  medicine_note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'dispatched', 'rejected')),
  courier_partner_id uuid references public.courier_partners(id) on delete set null,
  courier_name text not null default '',
  tracking_no text not null default '',
  admin_note text not null default '',
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create index on public.my_work_requests (created_at desc);
create index on public.my_work_requests (status);
create index on public.my_work_requests (phone_digits);

alter table public.courier_partners enable row level security;
alter table public.my_work_requests enable row level security;

revoke all on table public.courier_partners from anon, authenticated;
revoke all on table public.my_work_requests from anon, authenticated;
grant all on table public.courier_partners to service_role;
grant all on table public.my_work_requests to service_role;
