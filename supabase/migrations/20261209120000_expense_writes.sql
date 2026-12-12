-- Expense writes: an expense and its splits are saved in one transaction, so
-- the deferred split-total check sees them together. Both functions run as
-- the caller, so the usual Row Level Security policies decide access.
--
-- p_splits: [{ "member_id": "...", "amount": 1225, "shares": 2 | null, "percentage": 50 | null }, ...]
-- Amounts are minor units of the expense's currency and must add up to
-- p_amount (checked at commit by the expenses_split_total trigger).

create function expense_splitter.create_expense(
  p_group_id uuid,
  p_description text,
  p_amount bigint,
  p_currency text,
  p_exchange_rate numeric,
  p_exchange_rate_overridden boolean,
  p_paid_by uuid,
  p_split_type text,
  p_spent_at timestamptz,
  p_category text,
  p_notes text,
  p_splits jsonb
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_expense_id uuid := gen_random_uuid();
begin
  if jsonb_typeof(p_splits) <> 'array' or jsonb_array_length(p_splits) = 0 then
    raise exception 'An expense needs at least one split' using errcode = 'check_violation';
  end if;

  insert into expense_splitter.expenses (
    id, group_id, description, amount, currency, exchange_rate, exchange_rate_overridden,
    paid_by, split_type, spent_at, category, notes
  ) values (
    v_expense_id, p_group_id, btrim(p_description), p_amount, p_currency, p_exchange_rate,
    coalesce(p_exchange_rate_overridden, false), p_paid_by, p_split_type, p_spent_at,
    btrim(p_category), nullif(btrim(p_notes), '')
  );

  insert into expense_splitter.expense_splits (group_id, expense_id, member_id, amount, shares, percentage)
  select p_group_id, v_expense_id, s.member_id, s.amount, s.shares, s.percentage
  from jsonb_to_recordset(p_splits) as s(member_id uuid, amount bigint, shares numeric, percentage numeric);

  return v_expense_id;
end;
$$;

revoke execute on function expense_splitter.create_expense(uuid, text, bigint, text, numeric, boolean, uuid, text, timestamptz, text, text, jsonb)
  from public, anon;
grant execute on function expense_splitter.create_expense(uuid, text, bigint, text, numeric, boolean, uuid, text, timestamptz, text, text, jsonb)
  to authenticated;

-- Replaces every field of an expense and all of its splits. Raises
-- no_data_found when the expense doesn't exist in that group or the caller
-- can't see it.
create function expense_splitter.update_expense(
  p_group_id uuid,
  p_expense_id uuid,
  p_description text,
  p_amount bigint,
  p_currency text,
  p_exchange_rate numeric,
  p_exchange_rate_overridden boolean,
  p_paid_by uuid,
  p_split_type text,
  p_spent_at timestamptz,
  p_category text,
  p_notes text,
  p_splits jsonb
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if jsonb_typeof(p_splits) <> 'array' or jsonb_array_length(p_splits) = 0 then
    raise exception 'An expense needs at least one split' using errcode = 'check_violation';
  end if;

  update expense_splitter.expenses set
    description = btrim(p_description),
    amount = p_amount,
    currency = p_currency,
    exchange_rate = p_exchange_rate,
    exchange_rate_overridden = coalesce(p_exchange_rate_overridden, false),
    paid_by = p_paid_by,
    split_type = p_split_type,
    spent_at = p_spent_at,
    category = btrim(p_category),
    notes = nullif(btrim(p_notes), '')
  where id = p_expense_id and group_id = p_group_id;

  if not found then
    raise exception 'Expense % not found', p_expense_id using errcode = 'no_data_found';
  end if;

  delete from expense_splitter.expense_splits where expense_id = p_expense_id;

  insert into expense_splitter.expense_splits (group_id, expense_id, member_id, amount, shares, percentage)
  select p_group_id, p_expense_id, s.member_id, s.amount, s.shares, s.percentage
  from jsonb_to_recordset(p_splits) as s(member_id uuid, amount bigint, shares numeric, percentage numeric);
end;
$$;

revoke execute on function expense_splitter.update_expense(uuid, uuid, text, bigint, text, numeric, boolean, uuid, text, timestamptz, text, text, jsonb)
  from public, anon;
grant execute on function expense_splitter.update_expense(uuid, uuid, text, bigint, text, numeric, boolean, uuid, text, timestamptz, text, text, jsonb)
  to authenticated;
