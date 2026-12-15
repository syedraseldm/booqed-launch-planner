create table if not exists public.admin_bugs (
  id text primary key,
  date_reported date not null default current_date,
  reporter text not null,
  service_type text not null default 'All',
  module text not null,
  platform text not null default 'Web (All)',
  summary text not null,
  steps_to_reproduce text not null default '',
  expected_result text not null default '',
  actual_result text not null default '',
  severity text not null default 'Medium'
    check (severity in ('Low', 'Medium', 'High', 'Critical')),
  priority text not null default 'P2 - Medium',
  status text not null default 'Open'
    check (status in ('Open', 'In Progress', 'Pending', 'Resolved', 'Ready for QA', 'Closed')),
  assigned_dev text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.admin_bugs (
  id, date_reported, reporter, service_type, module, platform, summary,
  severity, priority, status, notes
) values
  ('ADMN-001', '2026-12-13', 'Syed Abdul Rasel', 'All', 'System Settings', 'Web (All)', 'Update Admin Portal typography to match brand style guidelines', 'Low', 'P3 - Low', 'Open', 'UI/Brand alignment task'),
  ('ADMN-002', '2026-12-13', 'Syed Abdul Rasel', 'All', 'Partner KYC Approval', 'Web (All)', 'Display "Approved By" admin info on approved partners list', 'Medium', 'P2 - Medium', 'Open', 'Approved-by details for partner records'),
  ('ADMN-003', '2026-12-13', 'Syed Abdul Rasel', 'All', 'System Settings', 'Web (All)', 'Fix page loading and API response delays across Admin Portal', 'High', 'P1 - High', 'Open', 'Performance optimization required'),
  ('ADMN-004', '2026-12-13', 'Syed Abdul Rasel', 'All', 'Disputes & Refunds', 'Web (All)', 'Refund fails with "Refund must be between 1 paise and the amount still refundable (0 paise)"', 'Critical', 'P0 - Immediate', 'Open', 'Refund balance calculation issue'),
  ('ADMN-005', '2026-12-13', 'Syed Abdul Rasel', 'All', 'Analytics & Reports', 'Web (All)', 'Analytics page fails to load data: missing public.admin_analytics(p_bucket, p_days)', 'Critical', 'P0 - Immediate', 'Open', 'Missing analytics database function'),
  ('ADMN-006', '2026-12-13', 'Syed Abdul Rasel', 'All', 'Analytics & Reports', 'Web (All)', 'Display Reports as a "Granular dashboard" with date-range report export', 'Medium', 'P2 - Medium', 'Open', 'Feature enhancement for Reports'),
  ('ADMN-007', '2026-12-13', 'Syed Abdul Rasel', 'All', 'System Settings', 'Web (All)', 'Support custom deep links for banners, services, marketing, influencers, and B2B partner discounts', 'Medium', 'P2 - Medium', 'Open', 'Deep linking feature for marketing and B2B'),
  ('ADMN-008', '2026-12-13', 'Syed Abdul Rasel', 'General Helper', 'Pricing', 'Web (All)', 'Add "General Helper" option to "Works on" list in Promo Code creation', 'Medium', 'P2 - Medium', 'Open', 'Promo Code works-on options'),
  ('ADMN-009', '2026-12-13', 'Syed Abdul Rasel', 'All', 'System Settings', 'Web (All)', 'Push Campaigns fails to load: missing table public.push_campaigns in schema cache', 'Critical', 'P0 - Immediate', 'Open', 'Missing push campaigns database table'),
  ('ADMN-010', '2026-12-13', 'Syed Abdul Rasel', 'All', 'System Settings', 'Web (All)', 'Update Home Banners page UI according to Stitch designs', 'Low', 'P3 - Low', 'Open', 'UI update per Stitch designs'),
  ('ADMN-011', '2026-12-14', 'Syed Abdul Rasel', 'All', 'System Settings', 'Web (All)', 'Fix pop-up notification position showing at the top in Admin Portal', 'Medium', 'P2 - Medium', 'Open', 'Notification pop-up positioning fix')
on conflict (id) do nothing;

alter table public.admin_bugs enable row level security;

create policy "Authenticated users can read admin bugs"
  on public.admin_bugs for select
  to authenticated
  using (true);

create policy "Authenticated users can insert admin bugs"
  on public.admin_bugs for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update admin bugs"
  on public.admin_bugs for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete admin bugs"
  on public.admin_bugs for delete
  to authenticated
  using (true);

create or replace function public.set_admin_bugs_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_admin_bugs_updated_at
  before update on public.admin_bugs
  for each row
  execute function public.set_admin_bugs_updated_at();
