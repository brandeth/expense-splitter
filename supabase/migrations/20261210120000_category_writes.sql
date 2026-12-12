-- Renaming and deleting a group's custom categories. Expenses store their
-- category by name, so both change the expenses too, in one transaction.
-- Adding a category is a plain insert (RLS: "Members manage categories").
-- The app checks names first (not one of the predefined ones, no clash);
-- the unique index on (group_id, lower(name)) is the backstop.

-- Renames a custom category and every expense filed under it. Raises
-- no_data_found when the category doesn't exist in that group or the caller
-- can't see it.
create function expense_splitter.rename_category(p_group_id uuid, p_category_id uuid, p_name text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_old text;
begin
  select name into v_old from expense_splitter.categories where id = p_category_id and group_id = p_group_id;
  if not found then
    raise exception 'Category % not found', p_category_id using errcode = 'no_data_found';
  end if;

  update expense_splitter.categories set name = btrim(p_name) where id = p_category_id;
  update expense_splitter.expenses set category = btrim(p_name) where group_id = p_group_id and category = v_old;
end;
$$;

revoke execute on function expense_splitter.rename_category(uuid, uuid, text) from public, anon;
grant execute on function expense_splitter.rename_category(uuid, uuid, text) to authenticated;

-- Deletes a custom category and moves its expenses to Other. Raises
-- no_data_found like rename_category.
create function expense_splitter.delete_category(p_group_id uuid, p_category_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_name text;
begin
  delete from expense_splitter.categories where id = p_category_id and group_id = p_group_id returning name into v_name;
  if not found then
    raise exception 'Category % not found', p_category_id using errcode = 'no_data_found';
  end if;

  update expense_splitter.expenses set category = 'Other' where group_id = p_group_id and category = v_name;
end;
$$;

revoke execute on function expense_splitter.delete_category(uuid, uuid) from public, anon;
grant execute on function expense_splitter.delete_category(uuid, uuid) to authenticated;
