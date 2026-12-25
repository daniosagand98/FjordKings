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
