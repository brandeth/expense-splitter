-- Database tests: Row Level Security, the split-total constraint and the
-- import function. Run with `npx supabase test db` against the local stack.
begin;
create extension if not exists pgtap with schema extensions;

select plan(62);

-- Two accounts and a guest.
insert into auth.users (id, aud, role, email, is_anonymous, raw_user_meta_data)
values
  ('a0000000-0000-4000-8000-00000000000a', 'authenticated', 'authenticated', 'ana@test.local', false, '{"app": "expense-splitter"}'),
  ('b0000000-0000-4000-8000-00000000000b', 'authenticated', 'authenticated', 'ben@test.local', false, '{"app": "expense-splitter"}'),
  ('c0000000-0000-4000-8000-00000000000c', 'authenticated', 'authenticated', null, true, '{"app": "expense-splitter"}');

select is(
  (select count(*)::int from expense_splitter.profiles where id in (
    'a0000000-0000-4000-8000-00000000000a', 'b0000000-0000-4000-8000-00000000000b', 'c0000000-0000-4000-8000-00000000000c')),
  3, 'a profile is created for every new user');

-- The project's user list is shared: another app's users are left alone.
insert into auth.users (id, aud, role, is_anonymous, created_at)
values ('e0000000-0000-4000-8000-00000000000e', 'authenticated', 'authenticated', true, now() - interval '2 days');
select is(
  (select count(*)::int from expense_splitter.profiles where id = 'e0000000-0000-4000-8000-00000000000e'),
  0, 'someone who signs up in another app gets no profile here');
select is(
  (select count(*)::int from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'v')),
  0, 'nothing is created in the public schema');

-- Ana imports a group with one expense split between her and a name-only member.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "a0000000-0000-4000-8000-00000000000a", "role": "authenticated"}', true);

select is(
  (select count(*)::int from expense_splitter.import_groups('{
    "groups": [{"id": "10000000-0000-4000-8000-000000000001", "name": "Trip", "description": "", "currency": "USD", "created_at": "2024-03-15T09:00:00Z"}],
    "members": [
      {"id": "20000000-0000-4000-8000-000000000001", "group_id": "10000000-0000-4000-8000-000000000001", "user_id": "a0000000-0000-4000-8000-00000000000a", "name": "Ana", "email": "ana@test.local", "avatar_color": "#6366F1", "position": 0},
      {"id": "20000000-0000-4000-8000-000000000002", "group_id": "10000000-0000-4000-8000-000000000001", "user_id": null, "name": "Dev", "email": null, "avatar_color": "#14B8A6", "position": 1}
    ],
    "expenses": [{"id": "30000000-0000-4000-8000-000000000001", "group_id": "10000000-0000-4000-8000-000000000001", "description": "Dinner", "amount": 2450, "currency": "USD", "exchange_rate": 1, "paid_by": "20000000-0000-4000-8000-000000000001", "split_type": "equal", "spent_at": "2024-03-16T19:00:00Z", "category": "Food & Drink", "notes": null, "recurring": null}],
    "splits": [
      {"group_id": "10000000-0000-4000-8000-000000000001", "expense_id": "30000000-0000-4000-8000-000000000001", "member_id": "20000000-0000-4000-8000-000000000001", "amount": 1225, "shares": null, "percentage": null},
      {"group_id": "10000000-0000-4000-8000-000000000001", "expense_id": "30000000-0000-4000-8000-000000000001", "member_id": "20000000-0000-4000-8000-000000000002", "amount": 1225, "shares": null, "percentage": null}
    ],
    "settlements": []
  }'::jsonb)),
  1, 'import_groups returns the new group id');

select is((select created_by from expense_splitter.groups where id = '10000000-0000-4000-8000-000000000001'),
  'a0000000-0000-4000-8000-00000000000a'::uuid, 'imported groups belong to the caller');
select is((select count(*)::int from expense_splitter.expense_splits), 2, 'Ana sees her splits');

-- Splits that don't add up are rejected when the transaction commits.
savepoint bad_split;
select throws_ok(
  $$
    insert into expense_splitter.expenses (id, group_id, description, amount, currency, exchange_rate, paid_by, split_type, category)
    values ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Taxi', 1000, 'USD', 1,
      '20000000-0000-4000-8000-000000000001', 'exact', 'Transport');
    insert into expense_splitter.expense_splits (group_id, expense_id, member_id, amount)
    values ('10000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 900);
    set constraints all immediate;
  $$,
  '23514', null, 'an expense whose splits miss its amount is rejected');
rollback to savepoint bad_split;

-- A payer from another group is rejected by the composite foreign key.
select throws_ok(
  $$
    insert into expense_splitter.groups (id, name, currency) values ('10000000-0000-4000-8000-000000000002', 'Other', 'EUR');
    insert into expense_splitter.group_members (id, group_id, name, avatar_color, position)
    values ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002', 'Zed', '#000000', 0);
    insert into expense_splitter.settlements (group_id, from_member, to_member, amount, currency, exchange_rate)
    values ('10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000003', 100, 'USD', 1);
  $$,
  '23503', null, 'members from another group cannot appear in a settlement');

-- Ana cannot link another account to a member.
select throws_ok(
  $$
    insert into expense_splitter.group_members (group_id, user_id, name, avatar_color, position)
    values ('10000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-00000000000b', 'Ben', '#F59E0B', 2)
  $$,
  '42501', null, 'members cannot be linked to someone else''s account');

-- create_group writes the group and its members together, linking the caller first.
select ok(
  expense_splitter.create_group('Flat', '  Shared flat  ', 'EUR',
    '[{"name": "Ana", "email": null, "avatar_color": "#6366F1"}, {"name": "Cy", "email": "cy@test.local", "avatar_color": "#F59E0B"}]'::jsonb
  ) is not null,
  'create_group returns the new group id');
select is(
  (select count(*)::int from expense_splitter.group_members m join expense_splitter.groups g on g.id = m.group_id where g.name = 'Flat'),
  2, 'create_group adds every member');
select is(
  (select m.user_id from expense_splitter.group_members m join expense_splitter.groups g on g.id = m.group_id where g.name = 'Flat' and m.position = 0),
  'a0000000-0000-4000-8000-00000000000a'::uuid, 'the first member is linked to the caller');
select ok(
  (select m.user_id is null from expense_splitter.group_members m join expense_splitter.groups g on g.id = m.group_id where g.name = 'Flat' and m.position = 1),
  'other members are name-only');

-- The currency is locked once money has been recorded.
select throws_ok(
  $$ update expense_splitter.groups set currency = 'EUR' where id = '10000000-0000-4000-8000-000000000001' $$,
  '23514', null, 'a group with expenses keeps its currency');
select lives_ok(
  $$ update expense_splitter.groups set currency = 'GBP' where name = 'Flat' $$,
  'a group without expenses can change currency');
select lives_ok(
  $$ update expense_splitter.groups set currency = 'PHP' where name = 'Flat' $$,
  'a group can use the Philippine peso');

-- create_expense writes an expense and its splits together. Each check forces the
-- deferred split-total trigger to run now, then defers it again: in the app every
-- call is its own transaction, checked at commit.
select lives_ok(
  $$
    select expense_splitter.create_expense('10000000-0000-4000-8000-000000000001', '  Ramen  ', 4850, 'JPY', 0.0067, true,
      '20000000-0000-4000-8000-000000000001', 'equal', '2024-03-17T12:00:00Z', 'Food & Drink', '  ',
      '[{"member_id": "20000000-0000-4000-8000-000000000001", "amount": 2425},
        {"member_id": "20000000-0000-4000-8000-000000000002", "amount": 2425}]'::jsonb);
    set constraints all immediate;
    set constraints all deferred;
  $$,
  'create_expense saves an expense whose splits add up');
select is(
  (select count(*)::int from expense_splitter.expense_splits s join expense_splitter.expenses e on e.id = s.expense_id where e.description = 'Ramen'),
  2, 'create_expense saves every split, with the description trimmed');
select ok(
  (select notes is null and exchange_rate_overridden and created_by = 'a0000000-0000-4000-8000-00000000000a'
   from expense_splitter.expenses where description = 'Ramen'),
  'create_expense stores a blank note as null, the override flag and the author');

savepoint bad_create;
select throws_ok(
  $$
    select expense_splitter.create_expense('10000000-0000-4000-8000-000000000001', 'Taxi', 1000, 'USD', 1, false,
      '20000000-0000-4000-8000-000000000001', 'exact', now(), 'Transport', null,
      '[{"member_id": "20000000-0000-4000-8000-000000000001", "amount": 900}]'::jsonb);
    set constraints all immediate;
  $$,
  '23514', null, 'create_expense rejects splits that miss the amount');
rollback to savepoint bad_create;

-- update_expense replaces the fields and every split.
select lives_ok(
  $$
    select expense_splitter.update_expense('10000000-0000-4000-8000-000000000001',
      (select id from expense_splitter.expenses where description = 'Ramen'), 'Ramen', 5000, 'JPY', 0.0067, false,
      '20000000-0000-4000-8000-000000000002', 'exact', '2024-03-17T12:00:00Z', 'Food & Drink', 'Late dinner',
      '[{"member_id": "20000000-0000-4000-8000-000000000001", "amount": 5000},
        {"member_id": "20000000-0000-4000-8000-000000000002", "amount": 0}]'::jsonb);
    set constraints all immediate;
    set constraints all deferred;
  $$,
  'update_expense saves new fields and splits');
select is(
  (select s.amount::int from expense_splitter.expense_splits s join expense_splitter.expenses e on e.id = s.expense_id
   where e.description = 'Ramen' and s.member_id = '20000000-0000-4000-8000-000000000001'),
  5000, 'update_expense replaces the splits');
select throws_ok(
  $$
    select expense_splitter.update_expense('10000000-0000-4000-8000-000000000001', gen_random_uuid(), 'Ghost', 100, 'USD', 1, false,
      '20000000-0000-4000-8000-000000000001', 'equal', now(), 'Other', null,
      '[{"member_id": "20000000-0000-4000-8000-000000000001", "amount": 100}]'::jsonb)
  $$,
  'P0002', null, 'update_expense reports an expense that does not exist');

-- Deleting an expense takes its splits with it.
select lives_ok(
  $$ delete from expense_splitter.expenses where description = 'Ramen'; set constraints all immediate; set constraints all deferred; $$,
  'an expense can be deleted');
select is(
  (select count(*)::int from expense_splitter.expense_splits where group_id = '10000000-0000-4000-8000-000000000001'),
  2, 'deleting an expense removes only its own splits');

-- Custom categories: renaming and deleting carry the group's expenses along.
select lives_ok(
  $$
    insert into expense_splitter.categories (group_id, name) values ('10000000-0000-4000-8000-000000000001', 'Coffee');
    select expense_splitter.create_expense('10000000-0000-4000-8000-000000000001', 'Flat white', 450, 'USD', 1, false,
      '20000000-0000-4000-8000-000000000001', 'equal', now(), 'Coffee', null,
      '[{"member_id": "20000000-0000-4000-8000-000000000001", "amount": 450}]'::jsonb);
    set constraints all immediate;
    set constraints all deferred;
  $$,
  'a custom category can be added and used');
select throws_ok(
  $$ insert into expense_splitter.categories (group_id, name) values ('10000000-0000-4000-8000-000000000001', 'COFFEE') $$,
  '23505', null, 'category names are unique per group, ignoring case');
select lives_ok(
  $$
    select expense_splitter.rename_category('10000000-0000-4000-8000-000000000001',
      (select id from expense_splitter.categories where name = 'Coffee'), ' Cafés ')
  $$,
  'rename_category renames a custom category');
select is(
  (select category from expense_splitter.expenses where description = 'Flat white'),
  'Cafés', 'rename_category moves its expenses to the new name');
select throws_ok(
  $$ select expense_splitter.rename_category('10000000-0000-4000-8000-000000000001', gen_random_uuid(), 'Ghost') $$,
  'P0002', null, 'rename_category reports a category that does not exist');
select lives_ok(
  $$
    select expense_splitter.delete_category('10000000-0000-4000-8000-000000000001',
      (select id from expense_splitter.categories where name = 'Cafés'))
  $$,
  'delete_category deletes a custom category');
select is(
  (select category from expense_splitter.expenses where description = 'Flat white'),
  'Other', 'delete_category moves its expenses to Other');

-- Ben sees nothing of Ana's and can't write into her group.
select set_config('request.jwt.claims', '{"sub": "b0000000-0000-4000-8000-00000000000b", "role": "authenticated"}', true);

select is((select count(*)::int from expense_splitter.groups), 0, 'Ben sees no groups');
select is((select count(*)::int from expense_splitter.group_members), 0, 'Ben sees no members');
select is((select count(*)::int from expense_splitter.expenses), 0, 'Ben sees no expenses');
select is((select count(*)::int from expense_splitter.expense_splits), 0, 'Ben sees no splits');
select is((select count(*)::int from expense_splitter.profiles), 1, 'Ben sees only his own profile');

select throws_ok(
  $$
    insert into expense_splitter.group_members (group_id, user_id, name, avatar_color, position)
    values ('10000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-00000000000b', 'Ben', '#F59E0B', 2)
  $$,
  '42501', null, 'Ben cannot add himself to Ana''s group');

select throws_ok(
  $$
    select expense_splitter.create_expense('10000000-0000-4000-8000-000000000001', 'Sneaky', 100, 'USD', 1, false,
      '20000000-0000-4000-8000-000000000001', 'equal', now(), 'Other', null,
      '[{"member_id": "20000000-0000-4000-8000-000000000001", "amount": 100}]'::jsonb)
  $$,
  '42501', null, 'Ben cannot add an expense to Ana''s group');
select throws_ok(
  $$ select expense_splitter.delete_category('10000000-0000-4000-8000-000000000001', gen_random_uuid()) $$,
  'P0002', null, 'Ben cannot delete categories in Ana''s group');

-- Signed-out visitors (anon role) see nothing.
reset role;
set local role anon;
select throws_ok(
  $$ select count(*) from expense_splitter.groups $$,
  '42501', null, 'signed-out requests have no access to the schema');

-- Members can't be hard-deleted on their own (removal is a soft delete).
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "a0000000-0000-4000-8000-00000000000a", "role": "authenticated"}', true);
select throws_ok(
  $$ delete from expense_splitter.group_members where id = '20000000-0000-4000-8000-000000000002' $$,
  '42501', null, 'members cannot be deleted directly');

-- Deleting a guest account removes their groups and everything in them.
reset role;
insert into auth.users (id, aud, role, is_anonymous, raw_user_meta_data)
values ('d0000000-0000-4000-8000-00000000000d', 'authenticated', 'authenticated', true, '{"app": "expense-splitter"}');
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "d0000000-0000-4000-8000-00000000000d", "role": "authenticated"}', true);
select expense_splitter.import_groups('{
  "groups": [{"id": "10000000-0000-4000-8000-0000000000d1", "name": "Guest trip", "description": "", "currency": "USD", "created_at": "2024-03-15T09:00:00Z"}],
  "members": [{"id": "20000000-0000-4000-8000-0000000000d1", "group_id": "10000000-0000-4000-8000-0000000000d1", "user_id": "d0000000-0000-4000-8000-00000000000d", "name": "Guest", "email": null, "avatar_color": "#6366F1", "position": 0}],
  "expenses": [{"id": "30000000-0000-4000-8000-0000000000d1", "group_id": "10000000-0000-4000-8000-0000000000d1", "description": "Snacks", "amount": 500, "currency": "USD", "exchange_rate": 1, "paid_by": "20000000-0000-4000-8000-0000000000d1", "split_type": "equal", "spent_at": "2024-03-16T19:00:00Z", "category": "Food & Drink", "notes": null, "recurring": null}],
  "splits": [{"group_id": "10000000-0000-4000-8000-0000000000d1", "expense_id": "30000000-0000-4000-8000-0000000000d1", "member_id": "20000000-0000-4000-8000-0000000000d1", "amount": 500, "shares": null, "percentage": null}],
  "settlements": []
}'::jsonb);
reset role;
select lives_ok(
  $$ update auth.users set created_at = now() - interval '2 days' where id = 'd0000000-0000-4000-8000-00000000000d';
     select expense_splitter.delete_expired_guests(); set constraints all immediate; $$,
  'expired guests are deleted along with their groups');
select is(
  (select count(*)::int from auth.users where id = 'd0000000-0000-4000-8000-00000000000d'),
  0, 'the expired guest is gone');
select is(
  (select count(*)::int from auth.users where id = 'e0000000-0000-4000-8000-00000000000e'),
  1, 'another app''s old anonymous user is kept');

-- Ana can delete her group; expenses, splits and members go with it.
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "a0000000-0000-4000-8000-00000000000a", "role": "authenticated"}', true);
select lives_ok(
  $$ delete from expense_splitter.groups where id = '10000000-0000-4000-8000-000000000001'; set constraints all immediate; $$,
  'deleting a group cascades through its expenses, splits and members');
select is(
  (select count(*)::int from expense_splitter.expense_splits where group_id = '10000000-0000-4000-8000-000000000001'),
  0, 'the deleted group leaves no splits behind');

-- ---------------------------------------------------------------------------
-- Abuse limits (20261212090000). Gus is a guest, Amy has an account. Both call
-- the API directly, so nothing in the app can stop them.
-- ---------------------------------------------------------------------------
reset role;
-- Earlier tests force the split check to run at once; real requests run it at commit.
set constraints all deferred;
insert into auth.users (id, aud, role, email, is_anonymous, raw_user_meta_data) values
  ('f0000000-0000-4000-8000-00000000000f', 'authenticated', 'authenticated', null, true, '{}'),
  ('aa000000-0000-4000-8000-0000000000aa', 'authenticated', 'authenticated', 'amy@test.local', false, '{}');

create function pg_temp.bulk(p_group uuid, p_member uuid, p_user uuid, p_expenses integer) returns jsonb
language sql as $f$
  with e as (select gen_random_uuid() as id from generate_series(1, p_expenses))
  select jsonb_build_object(
    'groups', jsonb_build_array(jsonb_build_object('id', p_group, 'name', 'Bulk', 'description', '', 'currency', 'USD')),
    'members', jsonb_build_array(jsonb_build_object('id', p_member, 'group_id', p_group, 'user_id', p_user,
      'name', 'Me', 'avatar_color', '#6366F1', 'position', 0)),
    'expenses', (select jsonb_agg(jsonb_build_object('id', id, 'group_id', p_group, 'description', 'x', 'amount', 100,
      'currency', 'USD', 'exchange_rate', 1, 'paid_by', p_member, 'split_type', 'equal',
      'spent_at', '2024-01-01T00:00:00Z', 'category', 'Other')) from e),
    'splits', (select jsonb_agg(jsonb_build_object('group_id', p_group, 'expense_id', id, 'member_id', p_member,
      'amount', 100)) from e),
    'settlements', '[]'::jsonb);
$f$;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "f0000000-0000-4000-8000-00000000000f", "role": "authenticated"}', true);
select throws_ok(
  $$ select expense_splitter.import_groups(pg_temp.bulk('10000000-0000-4000-8000-0000000000f1',
       '20000000-0000-4000-8000-0000000000f1', 'f0000000-0000-4000-8000-00000000000f', 201)) $$,
  'XL001', 'The guest demo holds up to 200 expenses. Create an account for more room.',
  'a guest can''t store more than 200 expenses');
select lives_ok(
  $$ select expense_splitter.import_groups(pg_temp.bulk('10000000-0000-4000-8000-0000000000f1',
       '20000000-0000-4000-8000-0000000000f1', 'f0000000-0000-4000-8000-00000000000f', 200)) $$,
  'a guest can store exactly 200');
select lives_ok(
  $$ insert into expense_splitter.groups (name, currency) select 'G' || n, 'USD' from generate_series(2, 15) n $$,
  'a guest can have 15 groups');
select throws_ok(
  $$ insert into expense_splitter.groups (name, currency) values ('One more', 'USD') $$,
  'XL001', null, 'but not 16');

select throws_ok(
  $$ update expense_splitter.groups set created_by = 'aa000000-0000-4000-8000-0000000000aa'
     where id = '10000000-0000-4000-8000-0000000000f1' $$,
  '42501', null, 'a group can''t be handed to someone else''s account');
select throws_ok(
  $$ update expense_splitter.group_members set group_id = gen_random_uuid()
     where id = '20000000-0000-4000-8000-0000000000f1' $$,
  '42501', null, 'members can''t be moved to another group');
select throws_ok(
  $$ update expense_splitter.groups set name = 'Padded' || repeat(' ', 5000)
     where id = '10000000-0000-4000-8000-0000000000f1' $$,
  '23514', null, 'names can''t be padded with spaces');

-- Amy's account has more room, but one group still stops at 1,000 expenses.
select set_config('request.jwt.claims', '{"sub": "aa000000-0000-4000-8000-0000000000aa", "role": "authenticated"}', true);
select throws_ok(
  $$ select expense_splitter.import_groups(pg_temp.bulk('10000000-0000-4000-8000-0000000000a1',
       '20000000-0000-4000-8000-0000000000a1', 'aa000000-0000-4000-8000-0000000000aa', 1001)) $$,
  'XL001', 'A group can hold up to 1,000 expenses. Start a new group to keep going.',
  'a group stops at 1,000 expenses, so its history always loads in full');
select lives_ok(
  $$ select expense_splitter.import_groups(pg_temp.bulk('10000000-0000-4000-8000-0000000000a1',
       '20000000-0000-4000-8000-0000000000a1', 'aa000000-0000-4000-8000-0000000000aa', 1000));
     select expense_splitter.import_groups(pg_temp.bulk('10000000-0000-4000-8000-0000000000a2',
       '20000000-0000-4000-8000-0000000000a2', 'aa000000-0000-4000-8000-0000000000aa', 1000)) $$,
  'an account can store 2,000 expenses across groups');
select throws_ok(
  $$ select expense_splitter.import_groups(pg_temp.bulk('10000000-0000-4000-8000-0000000000a3',
       '20000000-0000-4000-8000-0000000000a3', 'aa000000-0000-4000-8000-0000000000aa', 1)) $$,
  'XL001', 'An account holds up to 2,000 expenses. Delete some you no longer need to make room.', 'but not 2,001');
select throws_ok(
  $$ insert into expense_splitter.group_members (group_id, name, avatar_color, position)
     select '10000000-0000-4000-8000-0000000000a1', 'M' || n, '#000000', n from generate_series(1, 100) n $$,
  'XL001', null, 'a group stops at 100 members');
select throws_ok(
  $$ insert into expense_splitter.categories (group_id, name)
     select '10000000-0000-4000-8000-0000000000a1', 'C' || n from generate_series(1, 51) n $$,
  'XL001', null, 'a group stops at 50 custom categories');

-- Cleanup doesn't trust the label: Gus never had one.
reset role;
update auth.users set created_at = now() - interval '2 days'
  where id in ('f0000000-0000-4000-8000-00000000000f', 'aa000000-0000-4000-8000-0000000000aa');
select expense_splitter.delete_expired_guests();
select is((select count(*)::int from auth.users where id = 'f0000000-0000-4000-8000-00000000000f'),
  0, 'an expired guest with data here is deleted even without the app label');
select is((select count(*)::int from auth.users where id = 'aa000000-0000-4000-8000-0000000000aa'),
  1, 'an account is never deleted, however old');
select is((select count(*)::int from auth.users where id = 'e0000000-0000-4000-8000-00000000000e'),
  1, 'another app''s anonymous user is still kept');

select * from finish();
rollback;
