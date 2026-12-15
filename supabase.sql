-- =====================================================================
--  BASE DE DATOS DEL SITIO  ·  Guilber Alberca Vallejos · Ingeniería Civil
--  Pegar TODO este archivo en Supabase › SQL Editor › New query › Run
-- =====================================================================

-- 1) PERFILES: uno por usuario, se crea solo al registrarse ------------
create table if not exists public.perfiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  email          text,
  nombre         text,
  plan           text not null default 'free' check (plan in ('free','premium')),
  premium_hasta  timestamptz,
  es_admin       boolean not null default false,
  creado         timestamptz not null default now()
);

-- 2) PROYECTOS GUARDADOS (solo Premium puede crear) -------------------
create table if not exists public.proyectos (
  id        bigint generated always as identity primary key,
  user_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre    text not null check (char_length(nombre) between 1 and 120),
  herramienta text not null default 'espectro',
  datos     jsonb not null,
  creado    timestamptz not null default now()
);
create index if not exists proyectos_user_idx on public.proyectos(user_id);

-- 3) SOLICITUDES DE PAGO (Yape / Plin) ---------------------------------
create table if not exists public.solicitudes_pago (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  metodo     text not null check (metodo in ('Yape','Plin')),
  operacion  text not null check (char_length(operacion) between 3 and 40),
  monto      numeric(10,2),
  estado     text not null default 'pendiente' check (estado in ('pendiente','aprobada','rechazada')),
  creado     timestamptz not null default now()
);

-- 4) FUNCIONES DE APOYO ------------------------------------------------
create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select es_admin from perfiles where id = auth.uid()), false);
$$;

create or replace function public.es_premium() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select plan = 'premium' and premium_hasta > now()
                   from perfiles where id = auth.uid()), false);
$$;

-- Crea el perfil automáticamente cuando alguien se registra
create or replace function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into perfiles (id, email, nombre)
  values (new.id, new.email, left(coalesce(new.raw_user_meta_data->>'nombre', ''), 120))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users
  for each row execute function public.crear_perfil();

-- El administrador activa Premium por N meses (por defecto 12 = anual)
create or replace function public.activar_premium(p_user uuid, p_meses int default 12, p_solicitud bigint default null)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare v_hasta timestamptz;
begin
  if not es_admin() then raise exception 'Solo el administrador puede activar Premium'; end if;
  update perfiles
     set plan = 'premium',
         premium_hasta = greatest(coalesce(premium_hasta, now()), now()) + make_interval(months => p_meses)
   where id = p_user
   returning premium_hasta into v_hasta;
  if v_hasta is null then raise exception 'Usuario no encontrado'; end if;
  if p_solicitud is not null then
    update solicitudes_pago set estado = 'aprobada' where id = p_solicitud and user_id = p_user;
  end if;
  return v_hasta;
end $$;

create or replace function public.quitar_premium(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'Solo el administrador'; end if;
  update perfiles set plan = 'free', premium_hasta = null where id = p_user;
end $$;

create or replace function public.rechazar_solicitud(p_solicitud bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'Solo el administrador'; end if;
  update solicitudes_pago set estado = 'rechazada' where id = p_solicitud;
end $$;

-- 5) SEGURIDAD (Row Level Security) -----------------------------------
alter table public.perfiles         enable row level security;
alter table public.proyectos        enable row level security;
alter table public.solicitudes_pago enable row level security;

-- Perfiles: cada uno ve el suyo; el admin ve todos. Nadie edita su plan.
drop policy if exists perfil_ver on public.perfiles;
create policy perfil_ver on public.perfiles for select
  using (id = auth.uid() or public.es_admin());

-- Proyectos: solo el dueño; crear solo con Premium vigente
drop policy if exists proy_ver on public.proyectos;
create policy proy_ver on public.proyectos for select using (user_id = auth.uid());
drop policy if exists proy_crear on public.proyectos;
create policy proy_crear on public.proyectos for insert
  with check (user_id = auth.uid() and public.es_premium());
drop policy if exists proy_borrar on public.proyectos;
create policy proy_borrar on public.proyectos for delete using (user_id = auth.uid());

-- Solicitudes: el usuario crea y ve las suyas; el admin ve todas
drop policy if exists sol_crear on public.solicitudes_pago;
create policy sol_crear on public.solicitudes_pago for insert
  with check (user_id = auth.uid() and estado = 'pendiente');
drop policy if exists sol_ver on public.solicitudes_pago;
create policy sol_ver on public.solicitudes_pago for select
  using (user_id = auth.uid() or public.es_admin());

-- Permisos de las tablas (por si el proyecto no los da automáticamente)
grant usage on schema public to anon, authenticated;
grant select                 on public.perfiles         to authenticated;
grant select, insert, delete on public.proyectos        to authenticated;
grant select, insert         on public.solicitudes_pago to authenticated;
grant usage, select on all sequences in schema public   to authenticated;

-- Permisos de las funciones
revoke all on function public.activar_premium(uuid,int,bigint) from public, anon;
revoke all on function public.quitar_premium(uuid)            from public, anon;
revoke all on function public.rechazar_solicitud(bigint)      from public, anon;
grant execute on function public.activar_premium(uuid,int,bigint) to authenticated;
grant execute on function public.quitar_premium(uuid)            to authenticated;
grant execute on function public.rechazar_solicitud(bigint)      to authenticated;
grant execute on function public.es_premium() to authenticated;
grant execute on function public.es_admin()   to authenticated;

-- =====================================================================
-- 6) HACERTE ADMINISTRADOR  (ejecutar DESPUÉS de registrarte en el sitio)
--    Cambia el correo por el tuyo y ejecuta solo esta línea:
--
--    update public.perfiles set es_admin = true where email = 'TU_CORREO@gmail.com';
-- =====================================================================
