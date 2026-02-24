-- Date Planner Database Schema

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Locations Table
create table if not exists public.locations (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    description text,
    image_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Date Plans Table
create type plan_status as enum ('planned', 'completed');

create table if not exists public.date_plans (
    id uuid default uuid_generate_v4() primary key,
    location_id uuid references public.locations(id) on delete cascade not null,
    planned_date timestamp with time zone not null,
    outfits text,
    status plan_status default 'planned' not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Memories Table
create table if not exists public.memories (
    id uuid default uuid_generate_v4() primary key,
    date_plan_id uuid references public.date_plans(id) on delete cascade not null,
    notes text,
    image_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies (Row Level Security) - Simplified for Single User/Admin
alter table public.locations enable row level security;
alter table public.date_plans enable row level security;
alter table public.memories enable row level security;

-- Allow public read/write for now to streamline demo (assuming anon key usage or simple setup)
-- In a production environment, you should lock this down to authenticated users.
create policy "Allow public full access to locations" on public.locations for all using (true) with check (true);
create policy "Allow public full access to date_plans" on public.date_plans for all using (true) with check (true);
create policy "Allow public full access to memories" on public.memories for all using (true) with check (true);
