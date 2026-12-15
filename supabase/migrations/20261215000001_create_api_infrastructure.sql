create table if not exists public.api_infrastructure (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null default current_date,
  service_name text not null,
  category text not null default 'Other',
  console_url text not null default '',
  environment text not null default 'Both',
  credential_reference text not null default '',
  account_email text not null default '',
  billing_cycle text not null default 'Monthly',
  input_currency text not null default 'USD',
  entered_cost numeric(12, 2) not null default 0,
  monthly_cost_usd numeric(12, 2) not null default 0,
  monthly_cost_inr numeric(12, 2) not null default 0,
  annual_cost_inr numeric(12, 2) not null default 0,
  next_renewal_date date,
  renewal_status text not null default 'Active'
    check (renewal_status in ('Active', 'Pending', 'Expiring Soon', 'Renewed', 'Cancelled')),
  notes text not null default '',
  paid_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.api_infrastructure (
  entry_date,
  service_name,
  category,
  console_url,
  environment,
  account_email,
  billing_cycle,
  input_currency,
  entered_cost,
  monthly_cost_usd,
  monthly_cost_inr,
  annual_cost_inr,
  next_renewal_date,
  renewal_status,
  notes,
  paid_by
) values
  (
    '2026-11-26',
    'Figma Make AI',
    'Other',
    'https://www.figma.com/files/team/1630170414369614972/folder/592506267',
    'Both',
    'booqed.app@gmail.com',
    'Monthly',
    'USD',
    20,
    20,
    1839.48,
    22073.74,
    '2026-12-25',
    'Active',
    'No need to renew. Limit used.',
    'Syed Abdul Rasel'
  ),
  (
    '2026-05-10',
    'Namecheap',
    'Domain & DNS',
    'https://www.namecheap.com',
    'Both',
    'leosrabon',
    'Annual',
    'USD',
    13,
    1.08,
    99.64,
    1195.66,
    '2027-05-09',
    'Active',
    'Domain and DNS account.',
    'Syed Abdul Rasel'
  )
on conflict do nothing;

alter table public.api_infrastructure enable row level security;

create policy "Authenticated users can read api infrastructure"
  on public.api_infrastructure for select
  to authenticated
  using (true);

create policy "Authenticated users can insert api infrastructure"
  on public.api_infrastructure for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update api infrastructure"
  on public.api_infrastructure for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete api infrastructure"
  on public.api_infrastructure for delete
  to authenticated
  using (true);

create or replace function public.set_api_infrastructure_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_api_infrastructure_updated_at
  before update on public.api_infrastructure
  for each row
  execute function public.set_api_infrastructure_updated_at();
