-- FjordKings: automatyczne kopie zapisów graczy. Co 6 godzin zapisuje tych, u których coś się zmieniło, i trzyma 14 dni. Można uruchomić ponownie.
create table if not exists public.zapisy_kopia (id uuid, s text, rev integer, t timestamptz, kiedy timestamptz default now());
alter table public.zapisy_kopia add column if not exists powod text not null default 'reczna';
do $x$ begin
  if not exists (select 1 from pg_constraint where conname = 'zapisy_kopia_id_fkey') then
    alter table public.zapisy_kopia add constraint zapisy_kopia_id_fkey foreign key (id) references auth.users (id) on delete cascade;
  end if;
end $x$;
create index if not exists zapisy_kopia_id on public.zapisy_kopia (id, kiedy desc);
alter table public.zapisy_kopia enable row level security;
revoke all on public.zapisy_kopia from public, anon, authenticated;

create or replace function public.kopia_zapisow () returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  insert into public.zapisy_kopia (id, s, rev, t, powod)
  select z.id, z.s, z.rev, z.t, 'auto' from public.zapisy z
  where z.rev is distinct from (select k.rev from public.zapisy_kopia k where k.id = z.id order by k.kiedy desc limit 1);
  get diagnostics n = row_count;
  -- kopie ręczne (na przykład sprzed zerowania konta) zostają
  delete from public.zapisy_kopia where powod = 'auto' and kiedy < now() - interval '14 days';
  return n;
end $$;
revoke all on function public.kopia_zapisow () from public, anon, authenticated;

-- przywrócenie konta: select public.przywroc_zapis('nazwa gracza', '2026-12-27 06:00+01'); bierze ostatnią kopię sprzed podanej chwili
create or replace function public.przywroc_zapis (p_nazwa text, p_chwila timestamptz default now()) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid; k public.zapisy_kopia; r integer;
begin
  select g.id into u from public.gracze g where g.nazwa = p_nazwa;
  select * into k from public.zapisy_kopia c where c.id = u and c.kiedy <= p_chwila order by c.kiedy desc limit 1;
  if k.id is null then return 'brak kopii'; end if;
  select z.rev + 1000 into r from public.zapisy z where z.id = u;
  insert into public.zapisy_kopia (id, s, rev, t, powod) select z.id, z.s, z.rev, z.t, 'przed przywroceniem' from public.zapisy z where z.id = u;
  update public.zapisy set s = jsonb_set(k.s::jsonb, '{crev}', to_jsonb(r))::text, rev = r, dev = 'zero', t = now() where id = u;
  return 'przywrocono kopie z ' || k.kiedy;
end $$;
revoke all on function public.przywroc_zapis (text, timestamptz) from public, anon, authenticated;

-- HARMONOGRAM
create extension if not exists pg_cron;
select cron.schedule('kopia-zapisow', '17 */6 * * *', 'select public.kopia_zapisow()');
