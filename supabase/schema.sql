-- ============================================================
-- MyBook - Supabase Database Schema
-- Supabase ダッシュボードの SQL Editor で実行してください
-- ============================================================

-- profiles テーブル（auth.users と連携）
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text,
  created_at timestamp with time zone default now()
);

-- books テーブル
create table if not exists public.books (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  author text,
  image_url text,
  created_at timestamp with time zone default now()
);

-- notes テーブル
create table if not exists public.notes (
  id uuid default gen_random_uuid() primary key,
  book_id uuid references public.books(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text,
  rating integer check (rating >= 1 and rating <= 5),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.notes enable row level security;

-- profiles: 誰でも読める、自分だけ編集可
create policy "profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- books: 誰でも読める、自分だけ編集可
create policy "books are viewable by everyone"
  on public.books for select using (true);

create policy "users can insert own books"
  on public.books for insert with check (auth.uid() = user_id);

create policy "users can update own books"
  on public.books for update using (auth.uid() = user_id);

create policy "users can delete own books"
  on public.books for delete using (auth.uid() = user_id);

-- notes: 誰でも読める、自分だけ編集可
create policy "notes are viewable by everyone"
  on public.notes for select using (true);

create policy "users can insert own notes"
  on public.notes for insert with check (auth.uid() = user_id);

create policy "users can update own notes"
  on public.notes for update using (auth.uid() = user_id);

create policy "users can delete own notes"
  on public.notes for delete using (auth.uid() = user_id);

-- ============================================================
-- Storage: book-images バケット
-- Supabase ダッシュボード → Storage で手動作成するか、
-- 以下の SQL を実行してください
-- ============================================================

insert into storage.buckets (id, name, public)
values ('book-images', 'book-images', true)
on conflict (id) do nothing;

-- Storage ポリシー
create policy "book images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'book-images');

create policy "authenticated users can upload book images"
  on storage.objects for insert
  with check (bucket_id = 'book-images' and auth.role() = 'authenticated');

create policy "users can delete own book images"
  on storage.objects for delete
  using (bucket_id = 'book-images' and auth.uid()::text = (storage.foldername(name))[1]);
