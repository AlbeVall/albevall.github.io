-- Ejecutar en Supabase › SQL Editor (solo esta parte nueva)

-- =====================================================================
-- 7) OBRAS (herramienta Valorizaciones, solo Premium)
-- =====================================================================
create table if not exists public.obras (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre      text not null check (char_length(nombre) between 1 and 120),
  datos       jsonb not null,
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create index if not exists obras_user_idx on public.obras(user_id);
alter table public.obras enable row level security;
drop policy if exists obras_ver on public.obras;
create policy obras_ver on public.obras for select using (user_id = auth.uid());
drop policy if exists obras_crear on public.obras;
create policy obras_crear on public.obras for insert with check (user_id = auth.uid() and public.es_premium());
drop policy if exists obras_editar on public.obras;
create policy obras_editar on public.obras for update using (user_id = auth.uid() and public.es_premium()) with check (user_id = auth.uid());
drop policy if exists obras_borrar on public.obras;
create policy obras_borrar on public.obras for delete using (user_id = auth.uid());
grant select, insert, update, delete on public.obras to authenticated;
grant usage, select on all sequences in schema public to authenticated;
