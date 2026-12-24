-- Schéma de départ : profils et commandes, RLS partout (skill supabase-migration pour toute suite).
-- Appliquer en local (supabase db reset) ; en production, seulement à la demande de Lounes.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  provider_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_id_idx on public.orders (user_id);

alter table public.profiles enable row level security;
alter table public.orders enable row level security;

-- Chacun ne voit et ne modifie que son profil
create policy "profil lu par son propriétaire" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profil modifié par son propriétaire" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Chacun voit ses commandes et en crée en attente ; seul le webhook (clé secrète, hors RLS) les passe à payé
create policy "commandes lues par leur propriétaire" on public.orders for select to authenticated using ((select auth.uid()) = user_id);
create policy "commande créée en attente" on public.orders for insert to authenticated with check ((select auth.uid()) = user_id and status = 'pending' and provider_ref is null);

-- updated_at tenu à jour par la base
create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

-- Profil créé à l'inscription
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
