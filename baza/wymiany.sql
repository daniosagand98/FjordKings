-- FjordKings: handel ze znajomymi. Uruchom po znajomi.sql i profil.sql (można powtórzyć).
-- a daje "da", b wybiera "od", a potwierdza. Wartości muszą być podobne (80-125%), najwyżej 5 udanych wymian na dobę.
-- Rzeczy schodzą z zapisu gracza od razu przy ofercie, a gra sama wyrównuje zapis według stanu z tej tabeli.
create table if not exists public.wymiany (
  id   uuid primary key,
  a    uuid not null references auth.users (id) on delete cascade,
  b    uuid not null references auth.users (id) on delete cascade,
  da   jsonb not null,
  od   jsonb,
  stan text not null default 'czeka' check (stan in ('czeka', 'odp', 'ok', 'nie')),
  t    timestamptz not null default now(),
  tz   timestamptz not null default now(), -- ostatnia zmiana
  check (a <> b)
);
create index if not exists wymiany_a on public.wymiany (a, tz);
create index if not exists wymiany_b on public.wymiany (b, tz);
alter table public.wymiany enable row level security;
revoke all on public.wymiany from public, anon, authenticated;

-- wartość w surowcach; te same liczby ma gra (wyW w index.html)
create or replace function public.wym_war (p jsonb) returns integer language sql immutable set search_path = '' as $$
  select case when p ? 'i' then (40 + 16 * (p -> 'i' ->> 'l')::integer) * (array[1, 2, 5, 12])[(p -> 'i' ->> 'r')::integer + 1] else 0 end + coalesce((p ->> 'n')::integer, 0) $$;

-- z danych gracza zostają tylko znane pola w dopuszczalnych granicach; pusto = coś się nie zgadza
create or replace function public.wym_czysc (p jsonb, p_lv integer) returns jsonb language plpgsql immutable set search_path = '' as $$
declare i jsonb := p -> 'i'; w jsonb := '{}'; r integer; l integer; v integer;
begin
  if p is null or jsonb_typeof(p) <> 'object' then return null; end if;
  if i is not null and jsonb_typeof(i) <> 'null' then
    if coalesce(i ->> 't', '') not in ('helm', 'broda', 'topor', 'tarcza', 'buty', 'amulet') or coalesce(i ->> 's', '') not in ('sila', 'wytrz', 'spryt')
      or coalesce(i ->> 'b', '') !~ '^[0-9]{1,2}$' or coalesce(i ->> 'r', '') !~ '^[0-3]$' or coalesce(i ->> 'l', '') !~ '^[0-9]{1,3}$' or coalesce(i ->> 'v', '') !~ '^[0-9]{1,4}$'
      or coalesce(i ->> 'a', '') !~ '^[A-Za-z]{0,20}$' or coalesce(i ->> 'n', '') !~ '^[[:alpha:] ,.''-]{1,80}$' then return null; end if;
    r := (i ->> 'r')::integer; l := (i ->> 'l')::integer; v := (i ->> 'v')::integer;
    if l < 1 or l > p_lv + 8 or v < 1 or v > ceil((4 + 1.6 * l) * (array[1, 1.45, 1.95, 2.5])[r + 1] * 1.1) + 1 then return null; end if;
    w := jsonb_build_object('i', jsonb_build_object('t', i ->> 't', 'b', (i ->> 'b')::integer, 'r', r, 'l', l, 'v', v, 's', i ->> 's', 'a', nullif(i ->> 'a', ''), 'n', i ->> 'n'));
  end if;
  if coalesce(p ->> 'n', '0') !~ '^[0-9]{1,5}$' then return null; end if;
  if coalesce((p ->> 'n')::integer, 0) > 0 then
    if coalesce(p ->> 'r', '') not in ('w', 'z', 's') or (p ->> 'n')::integer > 30000 then return null; end if;
    w := w || jsonb_build_object('r', p ->> 'r', 'n', (p ->> 'n')::integer);
  end if;
  return case when w = '{}' then null else w end;
end $$;

create or replace function public.wym_dzis (p uuid) returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.wymiany where p in (a, b) and stan = 'ok' and tz > now() - interval '24 hours' $$;

-- odpowiada: ok, brak (to nie znajomy), limit (3 otwarte oferty), dzis (5 wymian na dobę), test, zla
create or replace function public.wym_nowa (p_id uuid, p_nr bigint, p_da jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x uuid := public.zn_kto(p_nr); c jsonb;
begin
  if u is null or x is null or p_id is null then return 'brak'; end if;
  perform 1 from public.gracze where id = u for update;
  if exists (select 1 from public.wymiany where id = p_id) then return case when exists (select 1 from public.wymiany where id = p_id and a = u) then 'ok' else 'zla' end; end if;
  if exists (select 1 from public.gracze where id in (u, x) and test) then return 'test'; end if;
  update public.wymiany set stan = 'nie', tz = now() where a = u and stan in ('czeka', 'odp') and tz < now() - interval '3 days';
  delete from public.wymiany where stan in ('ok', 'nie') and tz < now() - interval '60 days';
  if (select count(*) from public.wymiany where a = u and stan in ('czeka', 'odp')) >= 3 then return 'limit'; end if;
  if public.wym_dzis(u) >= 5 then return 'dzis'; end if;
  c := public.wym_czysc(p_da, (select poziom from public.gracze where id = u));
  if c is null or (c ? 'i') = (c ? 'n') or (c ? 'n' and (c ->> 'n')::integer < 50) then return 'zla'; end if;
  insert into public.wymiany (id, a, b, da) values (p_id, u, x, c);
  perform public.zn_powiadom(x, 'wym', '');
  return 'ok';
end $$;

-- b wybiera, co daje w zamian; odpowiada: ok, brak (oferty już nie ma), dzis, zla (zła wartość)
create or replace function public.wym_odp (p_id uuid, p_od jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); w public.wymiany; c jsonb; q integer; v integer;
begin
  select * into w from public.wymiany where id = p_id and b = u for update;
  if w.id is null or w.stan not in ('czeka', 'odp') or w.tz < now() - interval '3 days' then return 'brak'; end if;
  c := public.wym_czysc(p_od, (select poziom from public.gracze where id = u));
  if w.stan = 'odp' then return case when w.od = c then 'ok' else 'brak' end; end if;
  if public.wym_dzis(u) >= 5 then return 'dzis'; end if;
  if c is null or c ->> 'r' = w.da ->> 'r' then return 'zla'; end if;
  q := public.wym_war(w.da); v := public.wym_war(c);
  if v * 100 < q * 80 or v * 100 > q * 125 then return 'zla'; end if;
  update public.wymiany set od = c, stan = 'odp', tz = now() where id = p_id;
  perform public.zn_powiadom(w.a, 'odp', '');
  return 'ok';
end $$;

-- a potwierdza (p_tak) albo ktokolwiek z pary rezygnuje; odpowiada: ok, brak, dzis
create or replace function public.wym_koniec (p_id uuid, p_tak boolean) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); w public.wymiany;
begin
  select * into w from public.wymiany where id = p_id and u in (a, b) for update;
  if w.id is null then return 'brak'; end if;
  if w.stan in ('ok', 'nie') then return case when (w.stan = 'ok') = coalesce(p_tak, false) then 'ok' else 'brak' end; end if;
  if p_tak then
    if w.a <> u or w.stan <> 'odp' then return 'brak'; end if;
    perform 1 from public.gracze where id in (w.a, w.b) order by id for update;
    if public.wym_dzis(w.a) >= 5 or public.wym_dzis(w.b) >= 5 then return 'dzis'; end if;
    update public.wymiany set stan = 'ok', tz = now() where id = p_id;
    perform public.zn_powiadom(w.b, 'wok', '');
  else update public.wymiany set stan = 'nie', tz = now() where id = p_id; end if;
  return 'ok';
end $$;

create or replace function public.wym_lista () returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then return null; end if;
  update public.wymiany set stan = 'nie', tz = now() where u in (a, b) and stan in ('czeka', 'odp') and tz < now() - interval '3 days';
  return jsonb_build_object('dzis', public.wym_dzis(u), 'l', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'moja', w.a = u, 'nazwa', g.nazwa, 'da', w.da, 'od', w.od, 'stan', w.stan, 'tz', extract(epoch from w.tz)::bigint) order by w.tz desc)
    from public.wymiany w left join public.gracze g on g.id = case when w.a = u then w.b else w.a end where u in (w.a, w.b)), '[]'::jsonb));
end $$;

revoke all on function public.wym_war (jsonb), public.wym_czysc (jsonb, integer), public.wym_dzis (uuid), public.wym_nowa (uuid, bigint, jsonb), public.wym_odp (uuid, jsonb), public.wym_koniec (uuid, boolean), public.wym_lista () from public, anon, authenticated;
grant execute on function public.wym_nowa (uuid, bigint, jsonb), public.wym_odp (uuid, jsonb), public.wym_koniec (uuid, boolean), public.wym_lista () to authenticated;
