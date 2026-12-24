-- Schéma de départ : administrateurs et messages de contact, RLS partout (skill supabase-migration pour la suite).
-- Appliquer en local (supabase db reset) ; en production, seulement à la demande de Lounes.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
-- Aucune politique : la table ne se lit qu'à travers is_admin() ; on y ajoute un compte depuis le tableau de bord Supabase

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  message text not null check (char_length(trim(message)) between 10 and 5000),
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;

-- Tout le monde peut écrire un message (validation par les CHECK ci-dessus), seuls les administrateurs le lisent
create policy "message envoyé par un visiteur" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "messages lus par les administrateurs" on public.contact_messages for select to authenticated using ((select public.is_admin()));
create policy "messages supprimés par les administrateurs" on public.contact_messages for delete to authenticated using ((select public.is_admin()));
