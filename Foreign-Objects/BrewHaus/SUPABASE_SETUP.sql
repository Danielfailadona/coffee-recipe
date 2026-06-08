-- ═══════════════════════════════════════════════
--  BREWHAUS — Supabase Database Setup
--  Run this in: Supabase Dashboard → SQL Editor
--  Safe to re-run — all statements are idempotent
-- ═══════════════════════════════════════════════

-- ═══════════════════════════════════════════════
--  HELPER: security-definer role check
--  Bypasses RLS so it never triggers recursion.
-- ═══════════════════════════════════════════════
create or replace function public.is_staff_or_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('staff', 'admin')
  );
$$;

-- 1. PROFILES (extends Supabase auth.users)
create table if not exists public.profiles (
  id         uuid references auth.users on delete cascade primary key,
  full_name  text not null,
  email      text not null,
  role       text not null default 'customer' check (role in ('customer', 'staff', 'admin')),
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile"     on public.profiles;
drop policy if exists "Users can update own profile"   on public.profiles;
drop policy if exists "Staff can view all profiles"    on public.profiles;

create policy "Users can view own profile"     on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"   on public.profiles for update using (auth.uid() = id);
create policy "Staff can view all profiles"    on public.profiles for select using (public.is_staff_or_admin());

-- Auto-create profile on signup (bypasses RLS — runs as security definer)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'role', 'customer')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 2. MENU ITEMS
create table if not exists public.menu_items (
  id          uuid default gen_random_uuid() primary key,
  name        text not null,
  description text,
  category    text not null default 'Specialty',
  price       numeric(8,2) not null,
  available   boolean default true,
  created_at  timestamptz default now()
);
alter table public.menu_items enable row level security;

drop policy if exists "Anyone can view available menu items" on public.menu_items;
drop policy if exists "Staff can manage menu items"          on public.menu_items;

create policy "Anyone can view available menu items" on public.menu_items for select using (available = true);
create policy "Staff can manage menu items"          on public.menu_items for all using (public.is_staff_or_admin());

-- 3. ORDERS
create table if not exists public.orders (
  id           uuid default gen_random_uuid() primary key,
  user_id      uuid references public.profiles(id) on delete set null,
  status       text not null default 'pending' check (status in ('pending','preparing','ready','completed','cancelled')),
  total_amount numeric(10,2) not null,
  notes        text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);
alter table public.orders enable row level security;

drop policy if exists "Customers view own orders" on public.orders;
drop policy if exists "Customers create orders"   on public.orders;
drop policy if exists "Customers cancel orders"   on public.orders;
drop policy if exists "Staff view all orders"     on public.orders;
drop policy if exists "Staff update order status" on public.orders;

create policy "Customers view own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Customers create orders"   on public.orders for insert with check (auth.uid() = user_id);
create policy "Customers cancel orders"   on public.orders for update using (auth.uid() = user_id and status = 'pending');
create policy "Staff view all orders"     on public.orders for select using (public.is_staff_or_admin());
create policy "Staff update order status" on public.orders for update using (public.is_staff_or_admin());

-- 4. ORDER ITEMS
create table if not exists public.order_items (
  id           uuid default gen_random_uuid() primary key,
  order_id     uuid references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  quantity     int not null default 1,
  unit_price   numeric(8,2) not null,
  subtotal     numeric(10,2) not null
);
alter table public.order_items enable row level security;

drop policy if exists "Customers view own order items" on public.order_items;
drop policy if exists "Customers insert order items" on public.order_items;
drop policy if exists "Staff view all order items" on public.order_items;

create policy "Customers view own order items" on public.order_items for select using (
  exists (select 1 from public.orders where id = order_id and user_id = auth.uid())
);
create policy "Customers insert order items" on public.order_items for insert with check (
  exists (select 1 from public.orders where id = order_id and user_id = auth.uid())
);
create policy "Staff view all order items" on public.order_items for select using (public.is_staff_or_admin());

-- ═══════════════════════════════════════════════
--  SEED: Sample Menu Items
-- ═══════════════════════════════════════════════
insert into public.menu_items (name, description, category, price) values
  ('Venetian Affogato',   'Ristretto over vanilla bean gelato, dark chocolate shavings.',       'Espresso',   185.00),
  ('Saffron Cortado',     'Steamed milk infused with saffron and honey over double espresso.',  'Specialty',  210.00),
  ('Kyoto Cold Brew',     'Slow-drip 12-hour cold brew with notes of stone fruit.',             'Cold Brew',  165.00),
  ('Classic Espresso',    'Single origin espresso, bright and clean.',                          'Espresso',    95.00),
  ('Oat Milk Latte',      'Silky oat milk latte with a double espresso base.',                  'Latte',      155.00),
  ('Rose Cardamom Latte', 'House-made rose syrup with a hint of cardamom.',                     'Latte',      175.00),
  ('Butter Croissant',    'Freshly baked, golden and flaky.',                                   'Pastry',      85.00),
  ('Almond Danish',       'Layered pastry with almond cream filling.',                          'Pastry',      95.00)
on conflict do nothing;
