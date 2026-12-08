-- Expense Splitter: initial schema.
--
-- Money is stored as bigint minor units of its own currency (cents, whole yen),
-- with the exchange rate to the group currency captured on each expense and
-- settlement. Balances are derived in the app (lib/domain/balances.ts); there is
-- no per-expense "settled" flag.
--
-- Access: a user can see and change a group if they created it or are linked to
-- one of its members. Anonymous (guest) users are ordinary `authenticated`
-- users here, so guests and accounts share the same policies.

-- ---------------------------------------------------------------------------
-- Types and helpers
-- ---------------------------------------------------------------------------

create domain public.currency_code as text
  check (value in ('USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'MXN'));

create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (one per auth user, created by trigger)
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  default_currency public.currency_code not null default 'USD',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Groups and members
-- ---------------------------------------------------------------------------

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 280),
  currency public.currency_code not null,
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index groups_created_by_idx on public.groups (created_by);

create trigger groups_set_updated_at before update on public.groups
  for each row execute function public.set_updated_at();

-- Members can be name-only (no account): user_id is then null.
-- `position` is the member order, which decides who gets leftover cents.
create table public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  email text check (email is null or char_length(email) <= 254),
  avatar_color text not null check (avatar_color ~ '^#[0-9A-Fa-f]{6}$'),
  position integer not null check (position >= 0),
  created_at timestamptz not null default now(),
  unique (group_id, id),
  unique (group_id, user_id)
);

create index group_members_user_id_idx on public.group_members (user_id);

-- ---------------------------------------------------------------------------
-- Expenses and splits
-- ---------------------------------------------------------------------------

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  description text not null check (char_length(btrim(description)) between 1 and 120),
  -- Minor units of `currency`.
  amount bigint not null check (amount > 0),
  currency public.currency_code not null,
  -- 1 unit of `currency` = exchange_rate units of the group currency, at entry time.
  exchange_rate numeric(20, 10) not null check (exchange_rate > 0),
  exchange_rate_overridden boolean not null default false,
  paid_by uuid not null,
  split_type text not null check (split_type in ('equal', 'exact', 'percentage', 'shares')),
  spent_at timestamptz not null default now(),
  category text not null check (char_length(btrim(category)) between 1 and 40),
  notes text check (notes is null or char_length(notes) <= 1000),
  recurring text check (recurring in ('weekly', 'biweekly', 'monthly')),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (group_id, id),
  -- The payer must be a member of the same group.
  foreign key (group_id, paid_by) references public.group_members (group_id, id)
);

create index expenses_group_spent_at_idx on public.expenses (group_id, spent_at desc);
create index expenses_paid_by_idx on public.expenses (group_id, paid_by);

create trigger expenses_set_updated_at before update on public.expenses
  for each row execute function public.set_updated_at();

create table public.expense_splits (
  group_id uuid not null,
  expense_id uuid not null,
  member_id uuid not null,
  -- Minor units of the expense's currency.
  amount bigint not null check (amount >= 0),
  shares numeric(12, 4) check (shares is null or shares >= 0),
  percentage numeric(7, 4) check (percentage is null or percentage between 0 and 100),
  primary key (expense_id, member_id),
  foreign key (group_id, expense_id) references public.expenses (group_id, id) on delete cascade,
  foreign key (group_id, member_id) references public.group_members (group_id, id)
);

create index expense_splits_group_member_idx on public.expense_splits (group_id, member_id);

-- An expense's splits must add up to its amount. Checked at commit, so an
-- expense and its splits can be written in one transaction in any order.
create function public.check_expense_split_total() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_expense_id uuid;
  v_amount bigint;
  v_total bigint;
begin
  if tg_table_name = 'expenses' then
    v_expense_id := new.id;
  elsif tg_op = 'DELETE' then
    v_expense_id := old.expense_id;
  else
    v_expense_id := new.expense_id;
  end if;

  select amount into v_amount from public.expenses where id = v_expense_id;
  if not found then
    return null; -- the expense itself was deleted
  end if;

  select coalesce(sum(amount), 0) into v_total from public.expense_splits where expense_id = v_expense_id;
  if v_total <> v_amount then
    raise exception 'Splits for expense % add up to %, not %', v_expense_id, v_total, v_amount
      using errcode = 'check_violation';
  end if;
  return null;
end;
$$;

create constraint trigger expenses_split_total
  after insert or update of amount on public.expenses
  deferrable initially deferred
  for each row execute function public.check_expense_split_total();

create constraint trigger expense_splits_total
  after insert or update or delete on public.expense_splits
  deferrable initially deferred
  for each row execute function public.check_expense_split_total();

-- ---------------------------------------------------------------------------
-- Settlements
-- ---------------------------------------------------------------------------

create table public.settlements (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  from_member uuid not null,
  to_member uuid not null,
  -- Minor units of `currency`.
  amount bigint not null check (amount > 0),
  currency public.currency_code not null,
  exchange_rate numeric(20, 10) not null check (exchange_rate > 0),
  settled_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (from_member <> to_member),
  foreign key (group_id, from_member) references public.group_members (group_id, id),
  foreign key (group_id, to_member) references public.group_members (group_id, id)
);

create index settlements_group_settled_at_idx on public.settlements (group_id, settled_at desc);
create index settlements_from_member_idx on public.settlements (group_id, from_member);
create index settlements_to_member_idx on public.settlements (group_id, to_member);

-- ---------------------------------------------------------------------------
-- Custom categories (per group; the 9 predefined ones live in the app)
-- ---------------------------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  created_at timestamptz not null default now()
);

create unique index categories_group_name_idx on public.categories (group_id, lower(name));

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

-- Security definer so policies on group_members can call it without recursion.
create function public.can_access_group(p_group_id uuid) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = (select auth.uid())
  ) or exists (
    select 1 from public.groups
    where id = p_group_id and created_by = (select auth.uid())
  );
$$;

revoke execute on function public.can_access_group(uuid) from public, anon;
grant execute on function public.can_access_group(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.settlements enable row level security;
alter table public.categories enable row level security;

create policy "Users read their own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Users update their own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Members read their groups" on public.groups
  for select to authenticated using (public.can_access_group(id));
create policy "Users create groups they own" on public.groups
  for insert to authenticated with check (created_by = (select auth.uid()));
create policy "Members update their groups" on public.groups
  for update to authenticated using (public.can_access_group(id)) with check (public.can_access_group(id));
create policy "Creators delete their groups" on public.groups
  for delete to authenticated using (created_by = (select auth.uid()));

-- A member row may only be linked to the current user (or to nobody). Linking
-- other accounts (inviting by email) will go through a server-side function.
create policy "Members read group members" on public.group_members
  for select to authenticated using (public.can_access_group(group_id));
create policy "Members add group members" on public.group_members
  for insert to authenticated
  with check (public.can_access_group(group_id) and (user_id is null or user_id = (select auth.uid())));
create policy "Members update group members" on public.group_members
  for update to authenticated
  using (public.can_access_group(group_id))
  with check (public.can_access_group(group_id) and (user_id is null or user_id = (select auth.uid())));
create policy "Members remove group members" on public.group_members
  for delete to authenticated using (public.can_access_group(group_id));

create policy "Members manage expenses" on public.expenses
  for all to authenticated
  using (public.can_access_group(group_id)) with check (public.can_access_group(group_id));
create policy "Members manage expense splits" on public.expense_splits
  for all to authenticated
  using (public.can_access_group(group_id)) with check (public.can_access_group(group_id));
create policy "Members manage settlements" on public.settlements
  for all to authenticated
  using (public.can_access_group(group_id)) with check (public.can_access_group(group_id));
create policy "Members manage categories" on public.categories
  for all to authenticated
  using (public.can_access_group(group_id)) with check (public.can_access_group(group_id));

-- ---------------------------------------------------------------------------
-- Bulk import (guest demo data, example groups) in one transaction
-- ---------------------------------------------------------------------------

-- Runs as the caller, so every row passes the policies above. IDs are chosen
-- by the app so rows can reference each other. Returns the new group ids.
create function public.import_groups(payload jsonb) returns setof uuid
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.groups (id, name, description, currency, created_by, created_at)
  select g.id, g.name, g.description, g.currency, (select auth.uid()), coalesce(g.created_at, now())
  from jsonb_to_recordset(payload -> 'groups')
    as g(id uuid, name text, description text, currency text, created_at timestamptz);

  insert into public.group_members (id, group_id, user_id, name, email, avatar_color, position)
  select m.id, m.group_id, m.user_id, m.name, m.email, m.avatar_color, m.position
  from jsonb_to_recordset(payload -> 'members')
    as m(id uuid, group_id uuid, user_id uuid, name text, email text, avatar_color text, position integer);

  insert into public.expenses (
    id, group_id, description, amount, currency, exchange_rate, paid_by, split_type,
    spent_at, category, notes, recurring
  )
  select e.id, e.group_id, e.description, e.amount, e.currency, e.exchange_rate, e.paid_by, e.split_type,
    e.spent_at, e.category, e.notes, e.recurring
  from jsonb_to_recordset(payload -> 'expenses')
    as e(id uuid, group_id uuid, description text, amount bigint, currency text, exchange_rate numeric,
      paid_by uuid, split_type text, spent_at timestamptz, category text, notes text, recurring text);

  insert into public.expense_splits (group_id, expense_id, member_id, amount, shares, percentage)
  select s.group_id, s.expense_id, s.member_id, s.amount, s.shares, s.percentage
  from jsonb_to_recordset(payload -> 'splits')
    as s(group_id uuid, expense_id uuid, member_id uuid, amount bigint, shares numeric, percentage numeric);

  insert into public.settlements (id, group_id, from_member, to_member, amount, currency, exchange_rate, settled_at)
  select t.id, t.group_id, t.from_member, t.to_member, t.amount, t.currency, t.exchange_rate, t.settled_at
  from jsonb_to_recordset(payload -> 'settlements')
    as t(id uuid, group_id uuid, from_member uuid, to_member uuid, amount bigint, currency text,
      exchange_rate numeric, settled_at timestamptz);

  return query select g.id from jsonb_to_recordset(payload -> 'groups') as g(id uuid);
end;
$$;

revoke execute on function public.import_groups(jsonb) from public, anon;
grant execute on function public.import_groups(jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Guest cleanup
-- ---------------------------------------------------------------------------

-- Guests are anonymous auth users. Deleting the user cascades to their groups
-- and everything in them. Scheduled in the next migration.
create function public.delete_expired_guests(max_age interval default interval '24 hours') returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_deleted integer;
begin
  delete from auth.users where is_anonymous and created_at < now() - max_age;
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke execute on function public.delete_expired_guests(interval) from public, anon, authenticated;
