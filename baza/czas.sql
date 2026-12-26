alter table public.gracze add column if not exists czas integer not null default 0;
create or replace function public.zn_puls () returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then return null; end if;
  -- czas w grze: liczy się przerwa między pulsami, ale tylko krótka, czyli gdy gra była cały czas otwarta
  update public.gracze set czas = czas + case when widziany > now() - interval '60 seconds' then extract(epoch from now() - widziany)::integer else 0 end, widziany = now() where id = u;
  return jsonb_build_object(
    'zap', (select count(*) from public.znajomi where b = u and not ok),
    'naj', (select count(*) from public.najazdy where kogo = u and not odczyt),
    'wys', (select jsonb_build_object('id', w.id, 'nazwa', g.nazwa) from public.wyscigi w join public.gracze g on g.id = w.a
            where w.b = u and w.stan = 'czeka' and w.t > now() - interval '3 minutes' and coalesce(w.ta, w.t) > now() - interval '20 seconds' order by w.t desc limit 1));
end $$;
-- FjordKings: konto testowe poza rankingiem i profil gracza. Uruchom po znajomi.sql (można powtórzyć).
alter table public.gracze add column if not exists test boolean not null default false;

create or replace function public.ranking () returns table (miejsce bigint, nazwa text, trofea integer, jarl integer, poziom integer, ja boolean)
language sql stable security definer set search_path = '' as $$
  select * from (select row_number() over (order by g.trofea desc, g.jarl desc, g.poziom desc, g.od), g.nazwa, g.trofea, g.jarl, g.poziom, g.id = auth.uid() from public.gracze g where not g.test) r (m, n, t, j, p, ja)
  where r.m <= 100 or r.ja order by r.m $$;

-- to, co gracz pokazuje innym; obecność (gra, byl = ile sekund temu) i czas w grze (czas, w sekundach) widzą tylko znajomi i autor gry; stan: ja, ok, do, od albo pusto
create or replace function public.zn_profil (p_nazwa text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nazwa', g.nazwa, 'poziom', g.poziom, 'trofea', g.trofea, 'jarl', g.jarl, 'gra', w.ok and coalesce(g.widziany > now() - interval '45 seconds', false), 'byl', case when w.ok then extract(epoch from now() - coalesce(g.widziany, s.t))::bigint end,
    'czas', case when w.ok or g.id = auth.uid() then g.czas end,
    'wyg', j -> 'st' -> 'w', 'wypr', coalesce(j -> 'ac' -> 'c' -> 'q', '0'), 'wys', j -> 'st' -> 'wy', 'hala', j -> 'b' -> 'hala', 'got', j -> 'ac' -> 'got', 'eq', j -> 'eq',
    'w', jsonb_build_object('col', j -> 'col', 'beard', j -> 'beard', 'cl', j -> 'cl', 'sk', j -> 'sk'),
    'nr', z.nr, 'stan', case when g.id = auth.uid() then 'ja' when z.ok then 'ok' when z.b = auth.uid() then 'do' when z.a = auth.uid() then 'od' end,
    'dzis', (select count(*) from public.najazdy n where n.kto = auth.uid() and n.kogo = g.id and n.t > now() - interval '24 hours'))
  from public.gracze g left join (select id, t, s::jsonb as j from public.zapisy) s on s.id = g.id
  left join public.znajomi z on least(z.a, z.b) = least(g.id, auth.uid()) and greatest(z.a, z.b) = greatest(g.id, auth.uid())
  cross join lateral (select g.id <> auth.uid() and (coalesce(z.ok, false) or exists (select 1 from auth.users a where a.id = auth.uid() and a.raw_app_meta_data ->> 'admin' = 'true')) as ok) w
  where auth.uid() is not null and g.klucz = lower(regexp_replace(btrim(coalesce(p_nazwa, '')), '\s+', ' ', 'g')) $$;
revoke all on function public.zn_profil (text) from public, anon;
grant execute on function public.zn_profil (text) to authenticated;
