-- FjordKings: powiadomienia. Uruchom raz, po fjordkings.sql.
-- Gra wysyła listę „co i kiedy się skończy”, a baza pilnuje czasu i woła funkcję „powiadomienia”, która wysyła je na telefony.

-- klucze do wysyłki tworzy sama funkcja przy pierwszym uruchomieniu; graczom widać tylko klucz publiczny
create table if not exists public.push_klucze (
  id       integer primary key default 1 check (id = 1),
  haslo    text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  publiczny text,
  prywatny jsonb
);
insert into public.push_klucze (id) values (1) on conflict do nothing;

create table if not exists public.push_adresy (
  id     bigint generated always as identity primary key,
  kto    uuid not null references auth.users (id) on delete cascade,
  adres  text not null unique check (length(adres) < 1000 and adres ~ '^https://([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)/'),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth   text not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  od     timestamptz not null default now()
);
create index if not exists push_adresy_kto on public.push_adresy (kto);

create table if not exists public.push_plan (
  id  bigint generated always as identity primary key,
  kto uuid not null references auth.users (id) on delete cascade,
  k   text not null check (k ~ '^[a-z0-9-]{1,20}$'),
  o   timestamptz not null,
  t   text not null check (length(t) between 1 and 80),
  b   text not null check (length(b) <= 160)
);
create index if not exists push_plan_kto on public.push_plan (kto);
create index if not exists push_plan_o on public.push_plan (o);

-- kto ma teraz otwartą grę, temu nie wysyłamy
create table if not exists public.push_gra (
  kto uuid primary key references auth.users (id) on delete cascade,
  t   timestamptz not null default now()
);

alter table public.push_klucze enable row level security;
alter table public.push_adresy enable row level security;
alter table public.push_plan   enable row level security;
alter table public.push_gra    enable row level security;
revoke all on public.push_klucze, public.push_adresy, public.push_plan, public.push_gra from anon, authenticated;
grant all on public.push_klucze, public.push_adresy, public.push_plan, public.push_gra to service_role;

create or replace function public.push_klucz () returns text language sql stable security definer set search_path = '' as $$
  select publiczny from public.push_klucze where id = 1 $$;

create or replace function public.push_dodaj (p_adres text, p_p256dh text, p_auth text) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then return false; end if;
  insert into public.push_adresy (kto, adres, p256dh, auth) values (u, p_adres, p_p256dh, p_auth)
  on conflict (adres) do update set kto = excluded.kto, p256dh = excluded.p256dh, auth = excluded.auth, od = now();
  -- najwyżej 5 urządzeń na gracza, najstarsze wypada
  delete from public.push_adresy where kto = u and id not in (select id from public.push_adresy where kto = u order by od desc, id desc limit 5);
  return true;
end $$;

create or replace function public.push_usun (p_adres text) returns void language sql security definer set search_path = '' as $$
  delete from public.push_adresy where kto = auth.uid() and adres = p_adres $$;

-- p_ev: [{"k":"budowa-1","o":<czas w ms>,"t":"tytuł","b":"treść"}], p_gra: czy gracz ma teraz otwartą grę
create or replace function public.push_ustaw (p_ev jsonb, p_gra boolean) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null or jsonb_typeof(p_ev) <> 'array' or jsonb_array_length(p_ev) > 30 then return; end if;
  if p_gra then insert into public.push_gra (kto, t) values (u, now()) on conflict (kto) do update set t = now();
  else delete from public.push_gra where kto = u; end if;
  delete from public.push_plan where kto = u and k <> 'proba';
  insert into public.push_plan (kto, k, o, t, b)
  select u, e->>'k', to_timestamp((e->>'o')::numeric / 1000), left(e->>'t', 80), left(coalesce(e->>'b', ''), 160)
  from jsonb_array_elements(p_ev) e
  where e->>'k' <> 'proba' and (e->>'o')::numeric / 1000 between extract(epoch from now()) - 60 and extract(epoch from now()) + 2592000;
end $$;

create or replace function public.push_proba (p_t text, p_b text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then return; end if;
  delete from public.push_plan where kto = u and k = 'proba';
  insert into public.push_plan (kto, k, o, t, b) values (u, 'proba', now(), left(p_t, 80), left(p_b, 160));
end $$;

-- co trzeba wysłać teraz (próbne idzie zawsze, reszta tylko do graczy z zamkniętą grą)
create or replace function public.push_teraz () returns setof bigint language sql stable security definer set search_path = '' as $$
  select p.id from public.push_plan p where p.o <= now()
  and (p.k = 'proba' or not exists (select 1 from public.push_gra g where g.kto = p.kto and g.t > now() - interval '100 seconds')) $$;

-- bierze i od razu kasuje, więc nic nie wyjdzie dwa razy
create or replace function public.push_wez () returns table (id bigint, adres text, p256dh text, auth text, k text, t text, b text)
language sql security definer set search_path = '' as $$
  with d as (delete from public.push_plan p where p.id in (select public.push_teraz()) returning p.*)
  select a.id, a.adres, a.p256dh, a.auth, split_part(d.k, '-', 1), d.t, d.b from d join public.push_adresy a on a.kto = d.kto $$;

revoke all on function public.push_klucz (), public.push_dodaj (text, text, text), public.push_usun (text), public.push_ustaw (jsonb, boolean), public.push_proba (text, text), public.push_teraz (), public.push_wez () from public, anon, authenticated;
grant execute on function public.push_klucz (), public.push_dodaj (text, text, text), public.push_usun (text), public.push_ustaw (jsonb, boolean), public.push_proba (text, text) to authenticated;
grant execute on function public.push_wez () to service_role;

-- ZEGAR (od tego miejsca tylko w Supabase)
create extension if not exists pg_net;
create extension if not exists pg_cron;

create or replace function public.push_tik () returns void language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.push_teraz()) then
    perform net.http_post(
      url := 'https://peyrwcjtibcjglvpkvpx.supabase.co/functions/v1/powiadomienia',
      -- klucz publiczny gry (ten sam co w js/konfig.js), a prawdziwym zabezpieczeniem jest x-haslo
      headers := jsonb_build_object('content-type', 'application/json', 'apikey', 'sb_publishable_st2ad0yhrvqR-cOxu0Cezw_UqBRf5_y', 'authorization', 'Bearer sb_publishable_st2ad0yhrvqR-cOxu0Cezw_UqBRf5_y', 'x-haslo', (select haslo from public.push_klucze where id = 1)),
      body := '{}'::jsonb);
  end if;
end $$;
revoke all on function public.push_tik () from public, anon, authenticated;

select cron.schedule('powiadomienia', '15 seconds', 'select public.push_tik()');
select cron.schedule('sprzatanie-zegara', '20 3 * * *', $$delete from cron.job_run_details where end_time < now() - interval '1 day'$$);
