-- Usuwanie zgłoszeń: tylko konto autora (admin)
create or replace function public.usun_zgloszenie (p_id bigint) returns text language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from auth.users a where a.id = auth.uid() and a.raw_app_meta_data ->> 'admin' = 'true') then return 'zle'; end if;
  delete from public.zgloszenia where id = p_id;
  return 'ok';
end $$;
revoke all on function public.usun_zgloszenie (bigint) from public, anon, authenticated;
grant execute on function public.usun_zgloszenie (bigint) to authenticated;
