-- PowerPoint HTML5 (iSpring) games metadata & Supabase Storage bucket setup
-- Run in Supabase SQL Editor or via Supabase CLI migrations.

create table if not exists public.powerpoint_games (
  slug text primary key,
  title text not null,
  description text not null default '',
  alt text not null default '',
  thumbnail_url text not null,
  entry_file text not null default 'index.html',
  storage_prefix text,
  version text,
  is_playable boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint powerpoint_games_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint powerpoint_games_entry_file_safe check (
    entry_file <> ''
    and position('..' in entry_file) = 0
    and entry_file ~* '\.(html|htm)$'
  )
);

create index if not exists powerpoint_games_published_order_idx
  on public.powerpoint_games (is_published, sort_order, title);

create or replace function public.set_powerpoint_games_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_powerpoint_games_updated_at on public.powerpoint_games;
create trigger trg_powerpoint_games_updated_at
  before update on public.powerpoint_games
  for each row
  execute function public.set_powerpoint_games_updated_at();

alter table public.powerpoint_games enable row level security;

-- Explicit grants (required when the project does not auto-expose new tables to the Data API)
grant usage on schema public to anon, authenticated, service_role;
grant select on table public.powerpoint_games to anon, authenticated;
grant select, insert, update, delete on table public.powerpoint_games to service_role;

drop policy if exists "Public can read published powerpoint games" on public.powerpoint_games;
create policy "Public can read published powerpoint games"
  on public.powerpoint_games
  for select
  to anon, authenticated
  using (is_published = true);

-- Public storage bucket for versioned iSpring HTML5 bundles:
-- Object key layout: <slug>/<version>/<relative-path>
insert into storage.buckets (id, name, public)
values ('powerpoint-games', 'powerpoint-games', true)
on conflict (id) do update
  set public = excluded.public;

drop policy if exists "Public can read powerpoint game assets" on storage.objects;
create policy "Public can read powerpoint game assets"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'powerpoint-games');

-- Seed initial 4 portfolio games (playable becomes true once uploaded via CLI script)
insert into public.powerpoint_games (
  slug,
  title,
  description,
  alt,
  thumbnail_url,
  entry_file,
  is_playable,
  is_published,
  sort_order
)
values
  (
    'ai-la-trieu-phu',
    'Ai là triệu phú',
    'Trò chơi trắc nghiệm mô phỏng chương trình Ai là triệu phú với các mốc điểm thưởng và quyền trợ giúp cho tiết ôn tập Tin học.',
    'Trang mở đầu với logo tròn màu tím và các dấu hỏi màu vàng.',
    '/portfolio/powerpoint/ai-la-trieu-phu.webp',
    'index.html',
    false,
    true,
    1
  ),
  (
    'hat-cung-than-tuong',
    'Hát cùng thần tượng',
    'Trò chơi âm nhạc tương tác giúp học sinh vừa giải trí vừa trả lời câu hỏi kiến thức ngay trên lớp.',
    'Trang mở đầu với hai nhân vật cầm micro trên sân khấu.',
    '/portfolio/powerpoint/hat-cung-than-tuong.webp',
    'index.html',
    false,
    true,
    2
  ),
  (
    'lat-hinh-ghi-nho',
    'Lật hình ghi nhớ',
    'Trò chơi ghép cặp thẻ hình rèn luyện khả năng ghi nhớ thuật ngữ, biểu tượng và khái niệm Tin học.',
    'Trang mở đầu với ba thẻ hình minh họa nhiều màu.',
    '/portfolio/powerpoint/lat-hinh-ghi-nho.webp',
    'index.html',
    false,
    true,
    3
  ),
  (
    'hang-man',
    'Hang man',
    'Trò chơi đoán từ khóa Tin học theo từng chữ cái giúp học sinh củng cố từ vựng và khái niệm cốt lõi.',
    'Trang mở đầu trò đoán chữ trên nền giấy kẻ ô.',
    '/portfolio/powerpoint/hang-man.webp',
    'index.html',
    false,
    true,
    4
  )
on conflict (slug) do nothing;
