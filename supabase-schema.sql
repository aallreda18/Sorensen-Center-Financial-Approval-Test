-- Sorensen Center Financial Approvals: initial Supabase schema
-- Run once in Supabase Dashboard > SQL Editor for project ahoqlvdnboibvkkkwtmf.
-- Uses the Supabase Auth uid as the profile key. RLS is enabled on every table.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  preferred_name text,
  team text not null check (team in ('Admin','Leadership Experiences','Communications','Evaluation','Leader Development','Leadership Community')),
  role text not null default 'student_employee' check (role in ('student_employee','supervisor','admin','admin_supervisor')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.supervisor_teams (
  team text not null check (team in ('Admin','Leadership Experiences','Communications','Evaluation','Leader Development','Leadership Community')),
  supervisor_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (team, supervisor_id)
);

create table if not exists public.financial_approval_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  requester_name text not null,
  team text not null check (team in ('Admin','Leadership Experiences','Communications','Evaluation','Leader Development','Leadership Community')),
  vendor_name text not null,
  description_items text not null,
  quantity integer not null check (quantity > 0),
  expense_item text not null,
  business_justification text not null,
  event_name text not null,
  expected_participants text,
  event_date date not null,
  estimated_cost numeric(12,2) not null check (estimated_cost > 0),
  class_code text not null,
  recipient_names text,
  supervisor_status text not null default 'pending' check (supervisor_status in ('pending','approved','denied','requires_edits')),
  supervisor_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  admin_status text not null default 'in_progress' check (admin_status in ('in_progress','problem','reconciled')),
  receipt_status text not null default 'not_received' check (receipt_status in ('received','not_received')),
  receipt_total numeric(12,2),
  purchase_date date,
  card text,
  card_checked_out_by text,
  refund_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists financial_requests_team_created_idx on public.financial_approval_requests(team, created_at desc);
create index if not exists financial_requests_user_created_idx on public.financial_approval_requests(user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
drop trigger if exists financial_requests_set_updated_at on public.financial_approval_requests;
create trigger financial_requests_set_updated_at before update on public.financial_approval_requests
for each row execute function public.set_updated_at();

-- New accounts are unprivileged and must be approved by an administrator.
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  chosen_team text;
  chosen_name text;
begin
  if new.email is null or new.email !~* '@byu[.]edu$' then
    raise exception 'Please register with an @byu.edu email address.';
  end if;
  chosen_team := coalesce(new.raw_user_meta_data->>'team', 'Admin');
  if chosen_team not in ('Admin','Leadership Experiences','Communications','Evaluation','Leader Development','Leadership Community') then
    chosen_team := 'Admin';
  end if;
  chosen_name := coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1));
  insert into public.profiles (id, email, full_name, team, role, status)
  values (new.id, lower(new.email), chosen_name, chosen_team, 'student_employee', 'pending');
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- Security-definer predicates avoid recursive RLS reads of profiles/supervisor_teams.
create or replace function public.user_has_any_role(roles text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.status = 'approved' and p.role = any(roles)
  );
$$;

create or replace function public.user_can_review_team(request_team text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.user_has_any_role(array['admin','admin_supervisor'])
    or (
      public.user_has_any_role(array['supervisor','admin_supervisor'])
      and exists (
        select 1 from public.supervisor_teams st
        where st.team = request_team and st.supervisor_id = (select auth.uid())
      )
    );
$$;

grant execute on function public.user_has_any_role(text[]) to authenticated;
grant execute on function public.user_can_review_team(text) to authenticated;

create or replace function public.user_can_view_team(request_team text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.status = 'approved' and p.team = request_team
  ) or public.user_can_review_team(request_team);
$$;
grant execute on function public.user_can_view_team(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.supervisor_teams enable row level security;
alter table public.financial_approval_requests enable row level security;

drop policy if exists "profiles read self or authorized administrators" on public.profiles;
create policy "profiles read self or authorized administrators" on public.profiles
for select to authenticated using (
  id = (select auth.uid())
  or public.user_has_any_role(array['admin','admin_supervisor'])
  or public.user_can_view_team(team)
);
drop policy if exists "profiles manage by admins" on public.profiles;
create policy "profiles manage by admins" on public.profiles
for all to authenticated using (public.user_has_any_role(array['admin','admin_supervisor']))
with check (public.user_has_any_role(array['admin','admin_supervisor']));

drop policy if exists "supervisors read team assignments" on public.supervisor_teams;
create policy "supervisors read team assignments" on public.supervisor_teams
for select to authenticated using (
  supervisor_id = (select auth.uid())
  or public.user_has_any_role(array['admin','admin_supervisor'])
);
drop policy if exists "admins manage team assignments" on public.supervisor_teams;
create policy "admins manage team assignments" on public.supervisor_teams
for all to authenticated using (public.user_has_any_role(array['admin','admin_supervisor']))
with check (public.user_has_any_role(array['admin','admin_supervisor']));

drop policy if exists "requests read own or authorized team" on public.financial_approval_requests;
create policy "requests read own or authorized team" on public.financial_approval_requests
for select to authenticated using (
  user_id = (select auth.uid()) or public.user_can_view_team(team)
);
drop policy if exists "approved employees create own team requests" on public.financial_approval_requests;
create policy "approved employees create own team requests" on public.financial_approval_requests
for insert to authenticated with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.status = 'approved' and p.team = financial_approval_requests.team
  )
);

-- Workflow changes use narrow RPCs rather than unrestricted client updates.
create or replace function public.review_financial_request(request_id uuid, decision text, note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  request_team text;
begin
  if decision not in ('approved','denied','requires_edits') then
    raise exception 'Unsupported supervisor decision.';
  end if;
  select r.team into request_team from public.financial_approval_requests r where r.id = request_id;
  if request_team is null then raise exception 'Request not found.'; end if;
  if not public.user_can_review_team(request_team) then raise exception 'You are not authorized to review this team request.'; end if;
  update public.financial_approval_requests
  set supervisor_status = decision, supervisor_note = note,
      reviewed_by = (select auth.uid()), reviewed_at = now()
  where id = request_id;
end;
$$;
grant execute on function public.review_financial_request(uuid,text,text) to authenticated;

create or replace function public.reconcile_financial_request(
  request_id uuid,
  new_admin_status text,
  new_receipt_status text,
  final_total numeric default null,
  purchase_day date default null,
  purchasing_card text default null,
  checked_out_by text default null,
  note text default null
)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.user_has_any_role(array['admin','admin_supervisor']) then
    raise exception 'Only an administrator can reconcile a request.';
  end if;
  update public.financial_approval_requests
  set admin_status = new_admin_status,
      receipt_status = new_receipt_status,
      receipt_total = final_total,
      purchase_date = purchase_day,
      card = purchasing_card,
      card_checked_out_by = checked_out_by,
      refund_note = note
  where id = request_id;
  if not found then raise exception 'Request not found.'; end if;
end;
$$;
grant execute on function public.reconcile_financial_request(uuid,text,text,numeric,date,text,text,text) to authenticated;

-- Add the request table to Supabase Realtime once, if the project has the standard publication.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'financial_approval_requests'
     ) then
    execute 'alter publication supabase_realtime add table public.financial_approval_requests';
  end if;
end $$;

-- Enable PostgREST access to the app tables. RLS still controls every row.
grant select (id, full_name, preferred_name, team, role, status, created_at, updated_at)
  on public.profiles to authenticated;
grant select on public.supervisor_teams, public.financial_approval_requests to authenticated;
grant update on public.profiles, public.supervisor_teams to authenticated;
grant insert on public.financial_approval_requests to authenticated;


-- Shared demo data: persists and refreshes across browsers/devices.
create table if not exists public.demo_financial_requests (
  id text primary key, requester_name text not null, team text not null, vendor_name text not null,
  description_items text not null, quantity integer not null, expense_item text not null,
  business_justification text not null, event_name text not null, expected_participants text,
  event_date date not null, estimated_cost numeric(12,2) not null, class_code text not null,
  demo_user_id text not null, supervisor_status text not null default 'pending', supervisor_note text,
  admin_status text not null default 'in_progress', receipt_status text not null default 'not_received',
  created_at timestamptz not null default now()
);
alter table public.demo_financial_requests enable row level security;
grant select, insert, update on public.demo_financial_requests to anon, authenticated;
drop policy if exists "shared demo data" on public.demo_financial_requests;
create policy "shared demo data" on public.demo_financial_requests for all to anon, authenticated using (true) with check (true);


-- Shared demo profiles so custom demo accounts appear on every device.
create table if not exists public.demo_accounts (
  id text primary key, name text not null, role text not null check (role in ('Student Employee','Supervisor','Admin Team')),
  team text not null, created_at timestamptz not null default now()
);
alter table public.demo_accounts enable row level security;
grant select, insert, delete on public.demo_accounts to anon, authenticated;
drop policy if exists "shared demo profiles" on public.demo_accounts;
create policy "shared demo profiles" on public.demo_accounts for all to anon, authenticated using (true) with check (true);

-- Persist app preferences and notification read state in Supabase.
create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.demo_preferences (
  demo_user_id text primary key references public.demo_accounts(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_preferences enable row level security;
alter table public.demo_preferences enable row level security;
grant select, insert, update on public.user_preferences to authenticated;
grant select, insert, update on public.demo_preferences to anon, authenticated;
drop policy if exists "users manage own preferences" on public.user_preferences;
create policy "users manage own preferences" on public.user_preferences for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "shared demo preferences" on public.demo_preferences;
create policy "shared demo preferences" on public.demo_preferences for all to anon, authenticated using (true) with check (true);
