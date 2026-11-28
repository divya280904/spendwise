-- Allow anonymous / unauthenticated transactions and categories for easy testing / single user demo mode
-- Make user_id nullable or default to a dummy system user id if not authenticated

alter table public.transactions alter column user_id drop not null;
alter table public.categories alter column user_id drop not null;

-- Update RLS policies to allow reading and writing when auth.uid() is null (or for anyone in starter mode)
drop policy if exists "Users manage own transactions" on public.transactions;
create policy "Allow all on transactions" on public.transactions
for all using (true) with check (true);

drop policy if exists "Users manage own categories" on public.categories;
create policy "Allow all on categories" on public.categories
for all using (true) with check (true);

drop policy if exists "Users manage own budgets" on public.budgets;
create policy "Allow all on budgets" on public.budgets
for all using (true) with check (true);

drop policy if exists "Users manage own profile" on public.profiles;
create policy "Allow all on profiles" on public.profiles
for all using (true) with check (true);
