-- 0003 — RPC dasar (M1). RPC tukar/pindah/terbit menyusul di milestone berikutnya.

-- Dipanggil setelah auth.updateUser({ password }) di halaman Profil.
create function public.mark_password_changed() returns void
language sql security definer set search_path = '' as $$
  update public.profiles set uses_default_password = false where id = auth.uid();
$$;

-- Ping keep-alive (boleh dipanggil anon, tidak membuka data apa pun).
create function public.ping() returns text
language sql stable security definer set search_path = '' as $$
  select 'ok';
$$;

-- Fungsi bisa dieksekusi PUBLIC secara default; batasi.
revoke execute on all functions in schema public from public, anon;
grant execute on function public.ping() to anon, authenticated;
grant execute on function public.mark_password_changed() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_active_member() to authenticated;
grant execute on function public.month_visible(int) to authenticated;
grant execute on function public.event_visible(uuid) to authenticated;

-- Fungsi trigger tidak perlu dipanggil langsung oleh siapa pun.
revoke execute on function public.handle_new_user() from authenticated;
revoke execute on function public.check_assignment() from authenticated;

alter default privileges in schema public revoke execute on functions from public, anon;
