-- Fjordkings: zapisy gry. Wklej całość w Supabase > SQL Editor i uruchom raz.
create table if not exists public.zapisy (
  id  uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  s   text not null check (length(s) between 2 and 200000),
  rev integer not null check (rev > 0),
  dev text check (length(dev) < 40),
  t   timestamptz not null default now()
);

-- każdy gracz widzi i zmienia tylko swój zapis
alter table public.zapisy enable row level security;
drop policy if exists "swoj zapis: czytanie" on public.zapisy;
drop policy if exists "swoj zapis: dodanie"  on public.zapisy;
drop policy if exists "swoj zapis: zmiana"   on public.zapisy;
create policy "swoj zapis: czytanie" on public.zapisy for select to authenticated using ((select auth.uid()) = id);
create policy "swoj zapis: dodanie"  on public.zapisy for insert to authenticated with check ((select auth.uid()) = id);
create policy "swoj zapis: zmiana"   on public.zapisy for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
revoke all on public.zapisy from anon, authenticated;
grant select, insert, update on public.zapisy to authenticated;

-- zapis przechodzi tylko wtedy, gdy jest nowszy od tego w bazie (gra na dwóch urządzeniach naraz)
create or replace function public.zapisz (p_s text, p_rev integer, p_dev text)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.zapisy as z (id, s, rev, dev, t) values (auth.uid(), p_s, p_rev, p_dev, now())
  on conflict (id) do update set s = excluded.s, rev = excluded.rev, dev = excluded.dev, t = now() where z.rev < excluded.rev;
  return found;
end $$;
revoke all on function public.zapisz (text, integer, text) from public, anon;
grant execute on function public.zapisz (text, integer, text) to authenticated;

-- GRACZE I RANKING. Tabeli nikt nie rusza bezpośrednio, dostęp jest tylko przez funkcje poniżej.
create table if not exists public.gracze (
  id     uuid primary key references auth.users (id) on delete cascade,
  nazwa  text not null check (length(nazwa) between 3 and 24),
  klucz  text generated always as (lower(nazwa)) stored unique,
  trofea integer not null default 0,
  jarl   integer not null default 0,
  poziom integer not null default 1,
  od     timestamptz not null default now()
);
alter table public.gracze enable row level security;
revoke all on public.gracze from anon, authenticated;

-- przepisuje wynik z zapisu gry do rankingu
create or replace function public.licz_wynik () returns trigger language plpgsql security definer set search_path = '' as $$
declare j jsonb := new.s::jsonb;
begin
  update public.gracze set
    trofea = greatest(0, least(100000, coalesce((j->>'tr')::numeric, 0)))::integer,
    jarl   = greatest(0, least(10000,  coalesce((j->>'foe')::numeric, 0)))::integer,
    poziom = greatest(1, least(1000,   coalesce((j->>'lv')::numeric, 1)))::integer
  where id = new.id;
  return new;
end $$;
drop trigger if exists wynik on public.zapisy;
create trigger wynik after insert or update on public.zapisy for each row execute function public.licz_wynik();

-- odpowiada: ok, zajeta albo zla
create or replace function public.ustaw_nazwe (p_nazwa text) returns text language plpgsql security definer set search_path = '' as $$
declare n text := regexp_replace(btrim(coalesce(p_nazwa, '')), '\s+', ' ', 'g'); u uuid := auth.uid();
begin
  if u is null then return 'zla'; end if;
  -- 12 znaków mieści się w jednej linii rankingu (starsze, dłuższe nazwy gra każe zmienić)
  if length(n) not between 3 and 12 or n ~ '[^[:alnum:] _.''-]' or n !~ '^[[:alnum:]]' then return 'zla'; end if;
  insert into public.gracze (id, nazwa) values (u, n) on conflict (id) do update set nazwa = excluded.nazwa;
  update public.zapisy set t = t where id = u;
  return 'ok';
exception when unique_violation then return 'zajeta';
end $$;

create or replace function public.moja_nazwa () returns text language sql stable security definer set search_path = '' as $$
  select nazwa from public.gracze where id = auth.uid() $$;

-- pierwsza setka i zawsze własny wiersz
create or replace function public.ranking () returns table (miejsce bigint, nazwa text, trofea integer, jarl integer, poziom integer, ja boolean)
language sql stable security definer set search_path = '' as $$
  select * from (select row_number() over (order by g.trofea desc, g.jarl desc, g.poziom desc, g.od), g.nazwa, g.trofea, g.jarl, g.poziom, g.id = auth.uid() from public.gracze g) r (m, n, t, j, p, ja)
  where r.m <= 100 or r.ja order by r.m $$;

revoke all on function public.licz_wynik (), public.ustaw_nazwe (text), public.moja_nazwa (), public.ranking () from public, anon, authenticated;
grant execute on function public.ustaw_nazwe (text), public.moja_nazwa (), public.ranking () to authenticated;

-- ZGŁOSZENIA: gracz może tylko wysłać, listę widzi wyłącznie autor (konto z admin = true)
create table if not exists public.zgloszenia (
  id     bigint generated always as identity primary key,
  kto    uuid references auth.users (id) on delete cascade,
  rodzaj text not null check (rodzaj in ('blad', 'pomysl', 'fps')),
  tresc  text not null check (length(tresc) between 1 and 1500),
  dane   jsonb,
  t      timestamptz not null default now()
);
create index if not exists zgloszenia_kto on public.zgloszenia (kto, t);
alter table public.zgloszenia enable row level security;
revoke all on public.zgloszenia from anon, authenticated;

create or replace function public.zglos (p_rodzaj text, p_tresc text, p_dane jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null or length(coalesce(p_dane::text, '')) > 80000 then return 'zle'; end if;
  if (select count(*) from public.zgloszenia where kto = u and t > now() - interval '1 day') >= 15 then return 'limit'; end if;
  insert into public.zgloszenia (kto, rodzaj, tresc, dane) values (u, p_rodzaj, left(btrim(p_tresc), 1500), p_dane);
  return 'ok';
end $$;

create or replace function public.zgloszenia_graczy () returns table (id bigint, t timestamptz, nazwa text, rodzaj text, tresc text, dane jsonb)
language sql stable security definer set search_path = '' as $$
  select z.id, z.t, g.nazwa, z.rodzaj, z.tresc, z.dane from public.zgloszenia z left join public.gracze g on g.id = z.kto
  where exists (select 1 from auth.users a where a.id = auth.uid() and a.raw_app_meta_data ->> 'admin' = 'true')
  order by z.t desc limit 60 $$;

revoke all on function public.zglos (text, text, jsonb), public.zgloszenia_graczy () from public, anon, authenticated;
grant execute on function public.zglos (text, text, jsonb), public.zgloszenia_graczy () to authenticated;

-- Konto autora: po założeniu konta w grze uruchom z własnym adresem, a potem zaloguj się w grze jeszcze raz
-- update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"admin": true}' where email = 'TWOJ@EMAIL';
