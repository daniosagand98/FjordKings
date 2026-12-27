-- FjordKings: najazdy na losowych graczy. Uruchom po znajomi.sql i profil.sql (można powtórzyć).
-- Przeciwnik jest najbliższy poziomem i nigdy ten sam dwa razy z rzędu (chyba że minęła doba). Wygrana zabiera mu 10% surowców.
-- Obrona słabszych: spokój do 3 poziomu, 2 godziny tarczy po okradzeniu i najwyżej 3 kradzieże na dobę.
create table if not exists public.napady (
  id      uuid primary key default gen_random_uuid(),
  kto     uuid not null references auth.users (id) on delete cascade,
  kogo    uuid not null references auth.users (id) on delete cascade,
  stan    text not null default 'widok' check (stan in ('widok', 'walka', 'koniec')),
  proc    integer not null default 0,
  wygrana boolean not null default false,
  ile     jsonb not null default '{}',   -- ukradzione surowce
  tr      integer not null default 0,    -- trofea dla atakującego
  t       timestamptz not null default now(),
  odczyt  boolean not null default false -- czy okradziony już się dowiedział (i oddał surowce)
);
create index if not exists napady_kto on public.napady (kto, t);
create index if not exists napady_kogo on public.napady (kogo, t);
alter table public.napady enable row level security;
revoke all on public.napady from public, anon, authenticated;

-- ile da się teraz zabrać: 10% tego, co jest w zapisie (najwyżej pojemność magazynu), bez surowców zabranych już przez innych
create or replace function public.los_lup (p_kogo uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_object_agg(q.r, floor(greatest(0, least(q.ma, 600 * power(1.6, q.lv - 1)) - q.juz) * 0.10)::integer) from (
    select r.r, case when s.j ->> r.r ~ '^[0-9]{1,9}(\.[0-9]+)?$' then (s.j ->> r.r)::numeric else 0 end as ma,
      case when s.j -> 'b' ->> r.m ~ '^[0-9]{1,2}$' then least((s.j -> 'b' ->> r.m)::integer, 20) else 1 end as lv,
      coalesce((select sum((n.ile ->> r.r)::integer) from public.napady n where n.kogo = p_kogo and n.stan = 'koniec' and not n.odczyt), 0) as juz
    from (select z.s::jsonb as j from public.zapisy z where z.id = p_kogo) s cross join (values ('w', 'magazyn'), ('z', 'magazyn'), ('s', 'spichlerz')) r (r, m)) q $$;

-- szuka przeciwnika; zwraca {blad: limit albo nikt} albo {id, nazwa, poziom, lup, zostalo, osada}
create or replace function public.los_szukaj () returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); m public.gracze; hh integer; x uuid; ost uuid; ile bigint; i uuid;
begin
  select * into m from public.gracze where id = u for update;
  if m.id is null or m.test then return jsonb_build_object('blad', 'nikt'); end if;
  delete from public.napady where stan = 'widok' and kto = u or stan = 'koniec' and odczyt and t < now() - interval '30 days';
  ile := (select count(*) from public.napady where kto = u and t > now() - interval '24 hours');
  if ile >= 10 then return jsonb_build_object('blad', 'limit'); end if;
  ost := (select kogo from public.napady where kto = u and t > now() - interval '24 hours' order by t desc limit 1);
  hh := coalesce((select case when s::jsonb -> 'b' ->> 'hala' ~ '^[0-9]{1,2}$' then (s::jsonb -> 'b' ->> 'hala')::integer end from public.zapisy where id = u), 1);
  select g.id into x from public.gracze g join public.zapisy z on z.id = g.id
    cross join lateral (select case when z.s::jsonb -> 'b' ->> 'hala' ~ '^[0-9]{1,2}$' then (z.s::jsonb -> 'b' ->> 'hala')::integer else 1 end as h) q
    where g.id <> u and not g.test and g.poziom >= 3 and g.id is distinct from ost
      and not exists (select 1 from public.napady n where n.kogo = g.id and n.stan = 'koniec' and n.wygrana and n.t > now() - interval '2 hours')
      and (select count(*) from public.napady n where n.kogo = g.id and n.stan = 'koniec' and n.wygrana and n.t > now() - interval '24 hours') < 3
    order by abs(g.poziom - m.poziom) + 2 * abs(q.h - hh) + abs(g.trofea - m.trofea) / 50.0, random() limit 1;
  if x is null then return jsonb_build_object('blad', 'nikt'); end if;
  insert into public.napady (kto, kogo) values (u, x) returning id into i;
  return (select jsonb_build_object('id', i, 'nazwa', g.nazwa, 'poziom', g.poziom, 'lup', public.los_lup(x), 'zostalo', 10 - ile, 'osada', jsonb_build_object('def', j -> 'def', 'b', j -> 'b', 'a', j -> 'a', 'eq', j -> 'eq', 'lv', j -> 'lv'))
    from public.gracze g cross join (select s::jsonb as j from public.zapisy where id = x) s where g.id = x);
end $$;

create or replace function public.los_start (p_id uuid) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.napady set stan = 'walka', t = now() where id = p_id and kto = auth.uid() and stan = 'widok' and t > now() - interval '15 minutes';
  return found;
end $$;

-- wynik bitwy; powtórzone zapytanie oddaje to samo. Trofea najwyżej za 5 wygranych na dobę
create or replace function public.los_koniec (p_id uuid, p_proc integer, p_wygrana boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); n public.napady; p integer := least(100, greatest(0, coalesce(p_proc, 0)));
begin
  select * into n from public.napady where id = p_id and kto = u for update;
  if n.id is null or n.stan = 'widok' or n.stan = 'walka' and n.t < now() - interval '30 minutes' then return null; end if;
  if n.stan = 'walka' then
    n.wygrana := coalesce(p_wygrana, false);
    if n.wygrana then
      perform 1 from public.gracze where id = n.kogo for update;
      n.ile := coalesce(public.los_lup(n.kogo), '{}');
      n.tr := case when (select count(*) from public.napady where kto = u and stan = 'koniec' and tr > 0 and t > now() - interval '24 hours') < 5 then 10 else 0 end;
    end if;
    update public.napady set stan = 'koniec', proc = case when n.wygrana then 100 else p end, wygrana = n.wygrana, ile = n.ile, tr = n.tr, t = now() where id = p_id;
    perform public.zn_powiadom(n.kogo, 'los', case when n.wygrana then '1' else '0' end);
  end if;
  return jsonb_build_object('ile', n.ile, 'tr', n.tr);
end $$;

-- co mi zabrano od ostatniego razu; oddaje raz i odznacza, a gra odejmuje surowce
create or replace function public.los_straty () returns table (nazwa text, proc integer, wygrana boolean, ile jsonb) language sql security definer set search_path = '' as $$
  with n as (update public.napady x set odczyt = true where x.kogo = auth.uid() and x.stan = 'koniec' and not x.odczyt returning x.kto, x.proc, x.wygrana, x.ile, x.t)
  select coalesce(g.nazwa, '?'), n.proc, n.wygrana, n.ile from n left join public.gracze g on g.id = n.kto order by n.t desc $$;

revoke all on function public.los_lup (uuid), public.los_szukaj (), public.los_start (uuid), public.los_koniec (uuid, integer, boolean), public.los_straty () from public, anon, authenticated;
grant execute on function public.los_szukaj (), public.los_start (uuid), public.los_koniec (uuid, integer, boolean), public.los_straty () to authenticated;
