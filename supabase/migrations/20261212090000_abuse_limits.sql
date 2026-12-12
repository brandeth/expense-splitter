-- Abuse limits. Anyone can call the Data API directly with the public key, so
-- limits that live only in the app can be skipped. These are enforced here:
--
--   1. how much one person can store (guests less than accounts),
--   2. which columns can be changed after a row is created,
--   3. padding: text checks that ignored leading and trailing spaces,
--   4. guest cleanup that doesn't depend on a label the guest can edit.
--
-- Existing rows are never changed or removed; limits apply to new rows.

-- ---------------------------------------------------------------------------
-- 1. Storage limits
-- ---------------------------------------------------------------------------

-- Everything in a group counts towards the person who created it.
--
--   Guest:   15 groups, 200 expenses and 200 payments in total
--   Account: 30 groups, 2,000 expenses and 2,000 payments in total
--   Group:   1,000 expenses, 1,000 payments, 100 members (removed ones
--            included, because they stay for history) and 50 custom categories
--
-- The 1,000 per group also protects the balances: the Data API returns at most
-- 1,000 rows per list, so a bigger group would load only part of its history.
--
-- Runs before each row, so a bulk insert stops at the limit instead of writing
-- everything first. The lock makes simultaneous requests take turns;
-- otherwise each could count the rows before the others had saved theirs.
-- Errors use the code XL001, and their message is written for the user.
create function expense_splitter.enforce_limits() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
  v_is_guest boolean;
  v_max integer;
  v_count integer;
  v_noun text;
begin
  if tg_table_name = 'groups' then
    v_owner := new.created_by;
  else
    select created_by into v_owner from expense_splitter.groups where id = new.group_id;
  end if;
  if v_owner is null then
    return new; -- no such group: the foreign key or policy reports it
  end if;

  perform pg_advisory_xact_lock(hashtextextended('expense_splitter:' || v_owner::text, 0));

  -- Limits inside one group.
  if tg_table_name = 'group_members' then
    select count(*) into v_count from expense_splitter.group_members where group_id = new.group_id;
    if v_count >= 100 then
      raise exception 'A group can''t hold any more members. Start a new group to keep going.' using errcode = 'XL001';
    end if;
    return new;
  elsif tg_table_name = 'categories' then
    select count(*) into v_count from expense_splitter.categories where group_id = new.group_id;
    if v_count >= 50 then
      raise exception 'A group can have up to 50 custom categories. Delete one to make room.' using errcode = 'XL001';
    end if;
    return new;
  elsif tg_table_name = 'expenses' then
    select count(*) into v_count from expense_splitter.expenses where group_id = new.group_id;
    v_noun := 'expenses';
  elsif tg_table_name = 'settlements' then
    select count(*) into v_count from expense_splitter.settlements where group_id = new.group_id;
    v_noun := 'payments';
  else
    v_noun := 'groups';
  end if;
  if v_noun <> 'groups' and v_count >= 1000 then
    raise exception 'A group can hold up to 1,000 %. Start a new group to keep going.', v_noun using errcode = 'XL001';
  end if;

  -- Limits across everything this person owns.
  select coalesce(is_anonymous, false) into v_is_guest from auth.users where id = v_owner;
  if v_noun = 'groups' then
    v_max := case when v_is_guest then 15 else 30 end;
    select count(*) into v_count from expense_splitter.groups where created_by = v_owner;
  else
    v_max := case when v_is_guest then 200 else 2000 end;
    if v_noun = 'expenses' then
      select count(*) into v_count
      from expense_splitter.expenses e join expense_splitter.groups g on g.id = e.group_id
      where g.created_by = v_owner;
    else
      select count(*) into v_count
      from expense_splitter.settlements s join expense_splitter.groups g on g.id = s.group_id
      where g.created_by = v_owner;
    end if;
  end if;

  if v_count >= v_max then
    if v_is_guest then
      raise exception 'The guest demo holds up to % %. Create an account for more room.', v_max, v_noun
        using errcode = 'XL001';
    end if;
    raise exception 'An account holds up to % %. Delete some you no longer need to make room.',
      to_char(v_max, 'FM9,999'), v_noun using errcode = 'XL001';
  end if;
  return new;
end;
$$;

revoke execute on function expense_splitter.enforce_limits() from public, anon, authenticated;

create trigger groups_limit before insert on expense_splitter.groups
  for each row execute function expense_splitter.enforce_limits();
create trigger group_members_limit before insert on expense_splitter.group_members
  for each row execute function expense_splitter.enforce_limits();
create trigger expenses_limit before insert on expense_splitter.expenses
  for each row execute function expense_splitter.enforce_limits();
create trigger settlements_limit before insert on expense_splitter.settlements
  for each row execute function expense_splitter.enforce_limits();
create trigger categories_limit before insert on expense_splitter.categories
  for each row execute function expense_splitter.enforce_limits();

-- ---------------------------------------------------------------------------
-- 2. Columns that can change
-- ---------------------------------------------------------------------------

-- Only what the app edits. Ownership (created_by), the group a row belongs to
-- and who a member is linked to are fixed once created, so a group can't be
-- pushed onto someone else's account and rows can't be moved between groups
-- to get around the limits. Payments and splits are replaced, never edited.
revoke update on
  expense_splitter.groups,
  expense_splitter.group_members,
  expense_splitter.expenses,
  expense_splitter.expense_splits,
  expense_splitter.settlements,
  expense_splitter.categories
from authenticated;

grant update (name, description, currency) on expense_splitter.groups to authenticated;
grant update (name, email, avatar_color, position, removed_at) on expense_splitter.group_members to authenticated;
grant update (description, amount, currency, exchange_rate, exchange_rate_overridden, paid_by, split_type,
  spent_at, category, notes) on expense_splitter.expenses to authenticated;
grant update (name) on expense_splitter.categories to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Text length, spaces included
-- ---------------------------------------------------------------------------

alter table expense_splitter.groups
  add constraint groups_name_length check (char_length(name) <= 80);
alter table expense_splitter.group_members
  add constraint group_members_name_length check (char_length(name) <= 80);
alter table expense_splitter.expenses
  add constraint expenses_description_length check (char_length(description) <= 120),
  add constraint expenses_category_length check (char_length(category) <= 40);
alter table expense_splitter.categories
  add constraint categories_name_length check (char_length(name) <= 40);

-- ---------------------------------------------------------------------------
-- 4. Guest cleanup
-- ---------------------------------------------------------------------------

-- A guest can edit or leave out the app label in their metadata, so the label
-- alone can't decide who is cleaned up. Any expired anonymous user with a
-- profile or a group here is this app's guest, whatever the label says.
-- Accounts are never deleted, and neither are other apps' anonymous users,
-- who have nothing in this schema.
create or replace function expense_splitter.delete_expired_guests(max_age interval default interval '24 hours')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_deleted integer;
begin
  delete from auth.users u
  where u.is_anonymous
    and u.created_at < now() - max_age
    and (
      u.raw_user_meta_data ->> 'app' = 'expense-splitter'
      or exists (select 1 from expense_splitter.profiles p where p.id = u.id)
      or exists (select 1 from expense_splitter.groups g where g.created_by = u.id)
    );
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;
