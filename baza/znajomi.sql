-- FjordKings: znajomi, najazdy na ich wioski i wyścigi na żywo. Uruchom po fjordkings.sql i powiadomienia.sql (można powtórzyć).
-- Tabel nikt nie rusza bezpośrednio, gra używa tylko funkcji z końca pliku.

alter table public.gracze add column if not exists widziany timestamptz;
alter table public.gracze add column if not exists czas integer not null default 0;

create table if not exists public.znajomi (
  nr  bigint generated always as identity primary key,
  a   uuid not null references auth.users (id) on delete cascade, -- kto zaprosił
  b   uuid not null references auth.users (id) on delete cascade,
  ok  boolean not null default false,
  od  timestamptz not null default now(),
  check (a <> b)
);
create unique index if not exists znajomi_para on public.znajomi (least(a, b), greatest(a, b));
create index if not exists znajomi_b on public.znajomi (b);

create table if not exists public.najazdy (
  id       bigint generated always as identity primary key,
  kto      uuid not null references auth.users (id) on delete cascade,
  kogo     uuid not null references auth.users (id) on delete cascade,
  proc     integer not null check (proc between 0 and 100),
  wygrana  boolean not null,
  t        timestamptz not null default now(),
  odczyt   boolean not null default false
);
create index if not exists najazdy_kogo on public.najazdy (kogo) where not odczyt;
create index if not exists najazdy_kto on public.najazdy (kto, kogo, t);

-- wyścig: obaj atakują taką samą osadę (ziarno); stan: czeka, gra, koniec, nie
create table if not exists public.wyscigi (
  id     uuid primary key default gen_random_uuid(),
  a      uuid not null references auth.users (id) on delete cascade,
  b      uuid not null references auth.users (id) on delete cascade,
  stan   text not null default 'czeka' check (stan in ('czeka', 'gra', 'koniec', 'nie')),
  ziarno integer not null default (1 + floor(random() * 1000000))::integer,
  t      timestamptz not null default now(),
  start  timestamptz,
  pa integer not null default 0, pb integer not null default 0,   -- zniszczenia w procentach
  ca numeric, cb numeric,                                         -- czas walki w sekundach
  wa boolean, wb boolean,                                         -- wynik: zdobyta albo nie, pusto = jeszcze walczy
  ta timestamptz, tb timestamptz                                  -- ostatni znak życia
);
create index if not exists wyscigi_a on public.wyscigi (a, t);
create index if not exists wyscigi_b on public.wyscigi (b, t);

alter table public.znajomi enable row level security;
alter table public.najazdy enable row level security;
alter table public.wyscigi enable row level security;
revoke all on public.znajomi, public.najazdy, public.wyscigi from anon, authenticated;

-- id znajomego z danej pary albo pusto, gdy to nie jest mój przyjęty znajomy
create or replace function public.zn_kto (p_nr bigint) returns uuid language sql stable security definer set search_path = '' as $$
  select case when z.a = auth.uid() then z.b else z.a end from public.znajomi z where z.nr = p_nr and z.ok and auth.uid() in (z.a, z.b) $$;

-- powiadomienie na telefon w języku gracza; nie idzie, gdy ma je wyłączone albo ma otwartą grę
create or replace function public.zn_powiadom (p_do uuid, p_co text, p_dane text) returns void language plpgsql security definer set search_path = '' as $$
declare c jsonb; j text; kk text := 'zn' || p_co; tt text; bb text; n text := (select nazwa from public.gracze where id = auth.uid());
begin
  select s::jsonb -> 'cfg' into c from public.zapisy where id = p_do;
  if coalesce(c ->> 'n_zna', '1') = '0' or not exists (select 1 from public.push_adresy where kto = p_do) then return; end if;
  if exists (select 1 from public.push_gra g where g.kto = p_do and g.t > now() - interval '100 seconds') then return; end if;
  j := coalesce(c ->> 'lang', 'pl');
  tt := case p_co
    when 'zap' then case j when 'en' then 'New friend request' when 'no' then 'Ny venneforespørsel' when 'lt' then 'Kvietimas draugauti' else 'Zaproszenie do znajomych' end
    when 'wys' then case j when 'en' then 'Race challenge!' when 'no' then 'Utfordring til kappløp!' when 'lt' then 'Iššūkis lenktynėms!' else 'Wyzwanie na wyścig!' end
    when 'naj' then case j when 'en' then 'Your village was raided' when 'no' then 'Landsbyen din ble plyndret' when 'lt' then 'Tavo kaimas užpultas' else 'Najazd na twoją osadę' end
    when 'los' then case j when 'en' then 'Your village was attacked!' when 'no' then 'Landsbyen din ble angrepet!' when 'lt' then 'Tavo kaimas užpultas!' else 'Napad na twoją osadę!' end
    when 'wym' then case j when 'en' then 'Trade offer' when 'no' then 'Byttetilbud' when 'lt' then 'Mainų pasiūlymas' else 'Oferta wymiany' end
    when 'odp' then case j when 'en' then 'Answer to your offer' when 'no' then 'Svar på tilbudet ditt' when 'lt' then 'Atsakymas į tavo pasiūlymą' else 'Odpowiedź na twoją ofertę' end
    when 'wok' then case j when 'en' then 'Trade complete!' when 'no' then 'Byttet er i boks!' when 'lt' then 'Mainai pavyko!' else 'Wymiana udana!' end end;
  bb := coalesce(n, '?') || case p_co
    when 'zap' then case j when 'en' then ' wants to be your friend.' when 'no' then ' vil bli venn med deg.' when 'lt' then ' nori draugauti.' else ' chce cię dodać do znajomych.' end
    when 'wys' then case j when 'en' then ' is waiting for 3 minutes.' when 'no' then ' venter i 3 minutter.' when 'lt' then ' laukia 3 minutes.' else ' czeka na ciebie 3 minuty.' end
    when 'naj' then case j when 'en' then ' destroyed ' when 'no' then ' ødela ' when 'lt' then ' sugriovė ' else ': zniszczenia ' end || p_dane || '%.'
    when 'los' then case when p_dane = '1' then case j when 'en' then ' stole some of your resources.' when 'no' then ' stjal noen av ressursene dine.' when 'lt' then ' pavogė dalį tavo išteklių.' else ' kradnie ci część surowców.' end
      else case j when 'en' then ' attacked, but your defence held.' when 'no' then ' angrep, men forsvaret ditt holdt.' when 'lt' then ' puolė, bet tavo gynyba atlaikė.' else ' atakuje, ale twoja obrona wytrzymała.' end end
    when 'wym' then case j when 'en' then ' wants to trade with you.' when 'no' then ' vil bytte med deg.' when 'lt' then ' nori su tavimi mainytis.' else ' chce się z tobą wymienić.' end
    when 'odp' then case j when 'en' then ' chose what to give you.' when 'no' then ' har valgt hva du får.' when 'lt' then ' pasirinko, ką tau duos.' else ': już wiadomo, co dostaniesz w zamian.' end
    when 'wok' then case j when 'en' then ' accepted the trade.' when 'no' then ' godtok byttet.' when 'lt' then ' patvirtino mainus.' else ' potwierdza wymianę.' end end;
  delete from public.push_plan p where p.kto = p_do and p.k = kk;
  insert into public.push_plan (kto, k, o, t, b) values (p_do, kk, now(), left(tt, 80), left(bb, 160));
end $$;

-- odpowiada: ok, brak, sam, jest, limit
create or replace function public.zn_zapros (p_nazwa text) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x uuid; r public.znajomi;
begin
  if u is null then return 'brak'; end if;
  select id into x from public.gracze where klucz = lower(regexp_replace(btrim(coalesce(p_nazwa, '')), '\s+', ' ', 'g'));
  if x is null then return 'brak'; end if;
  if x = u then return 'sam'; end if;
  select * into r from public.znajomi z where least(z.a, z.b) = least(u, x) and greatest(z.a, z.b) = greatest(u, x);
  if found then
    if not r.ok and r.b = u then update public.znajomi set ok = true, od = now() where nr = r.nr; return 'ok'; end if;
    return 'jest';
  end if;
  if (select count(*) from public.znajomi z where u in (z.a, z.b)) >= 100
  or (select count(*) from public.znajomi z where z.a = u and not z.ok) >= 20 then return 'limit'; end if;
  insert into public.znajomi (a, b) values (u, x) on conflict do nothing;
  perform public.zn_powiadom(x, 'zap', '');
  return 'ok';
end $$;

-- przyjęcie zaproszenia albo usunięcie (odrzucenie, wycofanie, koniec znajomości)
create or replace function public.zn_odpowiedz (p_nr bigint, p_tak boolean) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if p_tak then update public.znajomi set ok = true, od = now() where nr = p_nr and b = u and not ok;
  else delete from public.znajomi where nr = p_nr and u in (a, b); end if;
  return found;
end $$;

-- stan: ok, do (zaproszenie do mnie), od (wysłane przeze mnie); dzis = najazdy z nagrodą z ostatnich 24 godzin
create or replace function public.zn_lista () returns table (nr bigint, nazwa text, trofea integer, poziom integer, stan text, gra boolean, dzis bigint)
language sql stable security definer set search_path = '' as $$
  select z.nr, g.nazwa, g.trofea, g.poziom, case when z.ok then 'ok' when z.b = auth.uid() then 'do' else 'od' end,
    z.ok and coalesce(g.widziany > now() - interval '45 seconds', false),
    (select count(*) from public.najazdy n where n.kto = auth.uid() and n.kogo = g.id and n.t > now() - interval '24 hours')
  from public.znajomi z join public.gracze g on g.id = case when z.a = auth.uid() then z.b else z.a end
  where auth.uid() in (z.a, z.b) order by z.ok, g.widziany desc nulls last, g.trofea desc $$;

-- obrona znajomego: tylko to, co potrzebne do bitwy
create or replace function public.zn_osada (p_nr bigint) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nazwa', g.nazwa, 'def', j -> 'def', 'b', j -> 'b', 'a', j -> 'a', 'eq', j -> 'eq', 'lv', j -> 'lv')
  from (select z.id, z.s::jsonb as j from public.zapisy z where z.id = public.zn_kto(p_nr)) q join public.gracze g on g.id = q.id $$;

-- wynik najazdu na znajomego; odpowiada, czy należy się nagroda (3 najazdy na tę samą osobę w ciągu 24 godzin)
create or replace function public.zn_najazd (p_nr bigint, p_proc integer, p_wygrana boolean) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x uuid := public.zn_kto(p_nr); n integer; p integer := greatest(0, least(100, coalesce(p_proc, 0)));
begin
  if x is null then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text || x::text, 0));
  select count(*) into n from public.najazdy where kto = u and kogo = x and t > now() - interval '24 hours';
  if n >= 3 then return false; end if;
  insert into public.najazdy (kto, kogo, proc, wygrana) values (u, x, p, coalesce(p_wygrana, false));
  perform public.zn_powiadom(x, 'naj', p::text);
  return true;
end $$;

-- kto mnie najechał od ostatniego razu; oddaje raz i odznacza
create or replace function public.zn_najechali () returns table (nazwa text, proc integer, wygrana boolean, t timestamptz) language sql security definer set search_path = '' as $$
  with n as (update public.najazdy x set odczyt = true where x.kogo = auth.uid() and not x.odczyt returning x.kto, x.proc, x.wygrana, x.t)
  select coalesce(g.nazwa, '?'), n.proc, n.wygrana, n.t from n left join public.gracze g on g.id = n.kto order by n.t desc limit 20 $$;

-- znak życia co kilkanaście sekund: ile zaproszeń, ile najazdów na mnie i czy ktoś mnie wyzywa
create or replace function public.zn_puls () returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then return null; end if;
  -- czas w grze: liczy się przerwa między pulsami, ale tylko krótka, czyli gdy gra była cały czas otwarta
  update public.gracze set czas = czas + case when widziany > now() - interval '60 seconds' then extract(epoch from now() - widziany)::integer else 0 end, widziany = now() where id = u;
  return jsonb_build_object(
    'teraz', extract(epoch from clock_timestamp()), -- wspólny zegar dnia i nocy
    'zap', (select count(*) from public.znajomi where b = u and not ok),
    'naj', (select count(*) from public.najazdy where kogo = u and not odczyt),
    'los', (select count(*) from public.napady where kogo = u and stan = 'koniec' and not odczyt),
    -- wymiany: ile czeka na mój ruch i kiedy coś się ostatnio zmieniło
    'wym', (select count(*) from public.wymiany where (b = u and stan = 'czeka' or a = u and stan = 'odp') and tz > now() - interval '3 days'),
    'wt', (select extract(epoch from max(tz)) from public.wymiany where u in (a, b)),
    'wys', (select jsonb_build_object('id', w.id, 'nazwa', g.nazwa) from public.wyscigi w join public.gracze g on g.id = w.a
            where w.b = u and w.stan = 'czeka' and w.t > now() - interval '3 minutes' and coalesce(w.ta, w.t) > now() - interval '20 seconds' order by w.t desc limit 1));
end $$;

-- WYŚCIG
create or replace function public.wy_wyzwij (p_nr bigint) returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x uuid := public.zn_kto(p_nr); r uuid;
begin
  if x is null then return null; end if;
  delete from public.wyscigi where t < now() - interval '30 days';
  update public.wyscigi set stan = 'nie' where a = u and stan = 'czeka';
  insert into public.wyscigi (a, b, ta) values (u, x, now()) returning id into r;
  perform public.zn_powiadom(x, 'wys', '');
  return r;
end $$;

create or replace function public.wy_odpowiedz (p_id uuid, p_tak boolean) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if p_tak then
    update public.wyscigi set stan = 'gra', start = now() + interval '7 seconds', ta = now(), tb = now()
    where id = p_id and b = u and stan = 'czeka' and t > now() - interval '3 minutes';
  else update public.wyscigi set stan = 'nie' where id = p_id and u in (a, b) and stan = 'czeka'; end if;
  return found;
end $$;

-- stan wyścigu widziany moimi oczami; p_proc, p_czas i p_wynik to mój postęp (p_wynik pusty = jeszcze walczę)
create or replace function public.wy_stan (p_id uuid, p_proc integer default null, p_czas numeric default null, p_wynik boolean default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); r public.wyscigi; ja boolean; c numeric := greatest(0, least(180, p_czas)); p integer := greatest(0, least(100, p_proc));
begin
  select * into r from public.wyscigi where id = p_id and u in (a, b) for update;
  if not found then return null; end if;
  ja := r.a = u;
  if r.stan = 'czeka' and r.t < now() - interval '3 minutes' then r.stan := 'nie'; end if;
  if ja then
    r.ta := now();
    if r.stan = 'gra' and r.wa is null and p_proc is not null then r.pa := p; r.ca := c; r.wa := p_wynik; end if;
  else
    r.tb := now();
    if r.stan = 'gra' and r.wb is null and p_proc is not null then r.pb := p; r.cb := c; r.wb := p_wynik; end if;
  end if;
  -- kto zniknął na 40 sekund, ten kończy z tym, co ma
  if r.stan = 'gra' and now() > r.start + interval '40 seconds' then
    if r.wa is null and r.ta < now() - interval '40 seconds' then r.wa := false; end if;
    if r.wb is null and r.tb < now() - interval '40 seconds' then r.wb := false; end if;
  end if;
  -- koniec, gdy skończyli obaj albo gdy jeden zdobył osadę, a drugi walczy już dłużej od niego
  if r.stan = 'gra' and ((r.wa is not null and r.wb is not null) or (r.wa and coalesce(r.cb, 0) > r.ca) or (r.wb and coalesce(r.ca, 0) > r.cb)) then
    r.stan := 'koniec'; r.wa := coalesce(r.wa, false); r.wb := coalesce(r.wb, false);
  end if;
  update public.wyscigi set stan = r.stan, pa = r.pa, pb = r.pb, ca = r.ca, cb = r.cb, wa = r.wa, wb = r.wb, ta = r.ta, tb = r.tb where id = p_id;
  return jsonb_build_object('stan', r.stan, 'ziarno', r.ziarno, 'za', extract(epoch from r.start - clock_timestamp()),
    'nazwa', (select nazwa from public.gracze where id = case when ja then r.b else r.a end),
    'ja', case when ja then jsonb_build_object('p', r.pa, 'c', r.ca, 'w', r.wa) else jsonb_build_object('p', r.pb, 'c', r.cb, 'w', r.wb) end,
    'on', case when ja then jsonb_build_object('p', r.pb, 'c', r.cb, 'w', r.wb) else jsonb_build_object('p', r.pa, 'c', r.ca, 'w', r.wa) end,
    -- 1 wygrana, -1 przegrana, 0 remis: najpierw zdobycie osady, potem krótszy czas, potem zniszczenia
    'wynik', case when r.stan <> 'koniec' then null else (case when ja then 1 else -1 end) * (case
      when r.wa and r.wb then sign(r.cb - r.ca) when r.wa then 1 when r.wb then -1 else sign(r.pa - r.pb) end) end);
end $$;

revoke all on function public.zn_kto (bigint), public.zn_powiadom (uuid, text, text), public.zn_zapros (text), public.zn_odpowiedz (bigint, boolean), public.zn_lista (), public.zn_osada (bigint),
  public.zn_najazd (bigint, integer, boolean), public.zn_najechali (), public.zn_puls (), public.wy_wyzwij (bigint), public.wy_odpowiedz (uuid, boolean), public.wy_stan (uuid, integer, numeric, boolean) from public, anon, authenticated;
grant execute on function public.zn_zapros (text), public.zn_odpowiedz (bigint, boolean), public.zn_lista (), public.zn_osada (bigint),
  public.zn_najazd (bigint, integer, boolean), public.zn_najechali (), public.zn_puls (), public.wy_wyzwij (bigint), public.wy_odpowiedz (uuid, boolean), public.wy_stan (uuid, integer, numeric, boolean) to authenticated;
