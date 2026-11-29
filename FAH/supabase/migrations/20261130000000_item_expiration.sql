-- Expiration dates and storage for inventory items (receipt_items).
-- Powers the "Coming up" section on Home.
--
-- New items get a best-guess expiration date and storage spot from their
-- category, so scanned receipts work without the user typing dates. The user
-- can still change both on an item later.

begin;

-- 1. New columns -----------------------------------------------------------------

alter table public.receipt_items
  add column expires_on date,
  add column storage text check (storage in ('Fridge', 'Freezer', 'Pantry'));

-- 2. Defaults by category --------------------------------------------------------
-- Rough shelf lives to start from. Tune these as the team learns more.

create or replace function public.shelf_life_days(category text)
returns integer
language sql immutable
as $$
  select case category
    when 'Protein'  then 3
    when 'Leftover' then 4
    when 'Produce'  then 7
    when 'Wheat'    then 7
    when 'Dairy'    then 10
    when 'Drinks'   then 10
    when 'Misc'     then 30
    when 'Snacks'   then 60
    when 'Sauces'   then 90
    when 'Frozen'   then 90
    when 'Pantry'   then 180
    when 'Spices'   then 365
    else 14
  end
$$;

create or replace function public.default_storage(category text)
returns text
language sql immutable
as $$
  select case
    when category = 'Frozen' then 'Freezer'
    when category in ('Produce', 'Protein', 'Dairy', 'Drinks', 'Leftover') then 'Fridge'
    else 'Pantry'
  end
$$;

-- 3. Fill them in automatically on new items --------------------------------------
-- Runs for every insert (scan, manual add), so the app doesn't have to.

create or replace function public.set_item_expiration()
returns trigger
language plpgsql
as $$
begin
  if new.expires_on is null then
    new.expires_on := coalesce(new.created_at, now())::date + public.shelf_life_days(new.category);
  end if;
  if new.storage is null then
    new.storage := public.default_storage(new.category);
  end if;
  return new;
end;
$$;

create trigger receipt_items_set_expiration
before insert on public.receipt_items
for each row execute function public.set_item_expiration();

-- 4. Give existing items a date too ------------------------------------------------

update public.receipt_items
set
  expires_on = created_at::date + public.shelf_life_days(category),
  storage = public.default_storage(category)
where expires_on is null;

commit;
