-- Execute no SQL Editor do Supabase.
create extension if not exists pgcrypto;

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  details text,
  category text not null default 'Outros',
  priority text not null default 'Média',
  status text not null default 'Pendente',
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

create policy "Users can read own tasks" on public.tasks
  for select using (auth.uid() = user_id);
create policy "Users can create own tasks" on public.tasks
  for insert with check (auth.uid() = user_id);
create policy "Users can update own tasks" on public.tasks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own tasks" on public.tasks
  for delete using (auth.uid() = user_id);

create index if not exists tasks_user_created_idx on public.tasks(user_id, created_at desc);
