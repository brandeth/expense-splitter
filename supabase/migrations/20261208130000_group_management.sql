-- Group management: create a group with its members in one transaction,
-- remove members without losing history, and lock the group currency once
-- money has been recorded against it.

-- ---------------------------------------------------------------------------
-- Removed members
-- ---------------------------------------------------------------------------

-- A removed member stays in the table so past expenses and settlements still
-- name them. The app only removes members whose balance is zero.
alter table expense_splitter.group_members add column removed_at timestamptz;

-- Members are never hard-deleted on their own any more: removal sets
-- removed_at. A member row only disappears with its whole group, so the
-- references to members can cascade. (With NO ACTION, deleting a group, or a
-- guest user, failed because splits still pointed at the deleted members.)
drop policy "Members remove group members" on expense_splitter.group_members;
revoke delete on expense_splitter.group_members from authenticated;

alter table expense_splitter.expense_splits
  drop constraint expense_splits_group_id_member_id_fkey,
  add constraint expense_splits_group_id_member_id_fkey
    foreign key (group_id, member_id) references expense_splitter.group_members (group_id, id) on delete cascade;
alter table expense_splitter.expenses
  drop constraint expenses_group_id_paid_by_fkey,
  add constraint expenses_group_id_paid_by_fkey
    foreign key (group_id, paid_by) references expense_splitter.group_members (group_id, id) on delete cascade;
alter table expense_splitter.settlements
  drop constraint settlements_group_id_from_member_fkey,
  add constraint settlements_group_id_from_member_fkey
    foreign key (group_id, from_member) references expense_splitter.group_members (group_id, id) on delete cascade,
  drop constraint settlements_group_id_to_member_fkey,
  add constraint settlements_group_id_to_member_fkey
    foreign key (group_id, to_member) references expense_splitter.group_members (group_id, id) on delete cascade;

-- ---------------------------------------------------------------------------
-- Currency lock
-- ---------------------------------------------------------------------------

-- Expenses and settlements store their rate to the group currency, so the
-- currency can only change while the group has neither.
create function expense_splitter.prevent_locked_currency_change() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.currency is distinct from old.currency and (
    exists (select 1 from expense_splitter.expenses where group_id = old.id)
    or exists (select 1 from expense_splitter.settlements where group_id = old.id)
  ) then
    raise exception 'The currency of group % can''t change once it has expenses or settlements', old.id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger groups_currency_lock before update of currency on expense_splitter.groups
  for each row execute function expense_splitter.prevent_locked_currency_change();

-- ---------------------------------------------------------------------------
-- Creators can always read their groups
-- ---------------------------------------------------------------------------

-- can_access_group() runs its own query, which can't see a row being inserted
-- in the same statement, so `insert ... returning` failed the read policy.
-- Checking the creator column directly covers that case.
drop policy "Members read their groups" on expense_splitter.groups;
create policy "Members read their groups" on expense_splitter.groups
  for select to authenticated
  using (created_by = (select auth.uid()) or expense_splitter.can_access_group(id));

-- ---------------------------------------------------------------------------
-- Create a group with its members
-- ---------------------------------------------------------------------------

-- p_members: [{ "name": "...", "email": "..." | null, "avatar_color": "#RRGGBB" }, ...]
-- The first member is the caller ("you") and is linked to their account.
-- Runs as the caller, so the usual policies apply. Returns the new group id.
create function expense_splitter.create_group(
  p_name text,
  p_description text,
  p_currency text,
  p_members jsonb
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_group_id uuid;
begin
  if jsonb_typeof(p_members) <> 'array' or jsonb_array_length(p_members) = 0 then
    raise exception 'A group needs at least one member' using errcode = 'check_violation';
  end if;

  v_group_id := gen_random_uuid();
  insert into expense_splitter.groups (id, name, description, currency)
  values (v_group_id, btrim(p_name), coalesce(btrim(p_description), ''), p_currency);

  insert into expense_splitter.group_members (group_id, user_id, name, email, avatar_color, position)
  select
    v_group_id,
    case when m.ordinality = 1 then (select auth.uid()) end,
    btrim(m.value ->> 'name'),
    nullif(btrim(m.value ->> 'email'), ''),
    m.value ->> 'avatar_color',
    (m.ordinality - 1)::integer
  from jsonb_array_elements(p_members) with ordinality as m(value, ordinality);

  return v_group_id;
end;
$$;

revoke execute on function expense_splitter.create_group(text, text, text, jsonb) from public, anon;
grant execute on function expense_splitter.create_group(text, text, text, jsonb) to authenticated;
