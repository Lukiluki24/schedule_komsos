-- 0002 — Row Level Security (SPEC.md: Keamanan & aturan bisnis)
-- Prinsip: key anon terlihat publik, jadi SEMUA aturan ditegakkan di sini.

-- HELPER ----------------------------------------------------------------------

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  );
$$;

create function public.is_active_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and is_active);
$$;

-- Bulan terlihat bila sudah terbit (anggota aktif) atau pemanggil admin.
create function public.month_visible(p_month_id int) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin() or (
    public.is_active_member() and exists (
      select 1 from public.schedule_months where id = p_month_id and status = 'published'
    )
  );
$$;

create function public.event_visible(p_event_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.month_visible((select month_id from public.events where id = p_event_id));
$$;

-- HAK DASAR -------------------------------------------------------------------
-- anon tidak boleh apa pun, kecuali baca positions (ping keep-alive).
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
grant select on public.positions to anon;

-- Tabel yang hanya boleh ditulis lewat RPC / trigger: cabut hak tulis langsung.
revoke insert, update, delete on public.assignments from authenticated;
revoke insert, update, delete on public.assignment_changes from authenticated;
revoke insert, update, delete on public.audit_log from authenticated;
revoke insert, delete on public.notifications from authenticated;
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;
-- Profil: anggota hanya boleh mengubah nama tampilan & WA miliknya sendiri.
revoke insert, update, delete on public.profiles from authenticated;
grant update (display_name, whatsapp) on public.profiles to authenticated;

-- AKTIFKAN RLS DI SEMUA TABEL -------------------------------------------------
alter table public.profiles           enable row level security;
alter table public.positions          enable row level security;
alter table public.member_positions   enable row level security;
alter table public.schedule_months    enable row level security;
alter table public.events             enable row level security;
alter table public.event_slots        enable row level security;
alter table public.assignments        enable row level security;
alter table public.assignment_changes enable row level security;
alter table public.unavailability     enable row level security;
alter table public.notifications      enable row level security;
alter table public.audit_log          enable row level security;
alter table public.settings           enable row level security;

-- profiles
create policy profiles_select on public.profiles
  for select to authenticated using (public.is_active_member() or id = auth.uid());
create policy profiles_update_self on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- positions & member_positions & settings: baca semua login, tulis admin
create policy positions_select on public.positions
  for select to anon, authenticated using (true);
create policy positions_admin on public.positions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy member_positions_select on public.member_positions
  for select to authenticated using (public.is_active_member());
create policy member_positions_admin on public.member_positions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy settings_select on public.settings
  for select to authenticated using (public.is_active_member());
create policy settings_admin on public.settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- schedule_months: login lihat yang terbit, admin semua
create policy months_select on public.schedule_months
  for select to authenticated using (public.month_visible(id));
create policy months_admin on public.schedule_months
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- events & event_slots
create policy events_select on public.events
  for select to authenticated using (public.month_visible(month_id));
create policy events_admin on public.events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy slots_select on public.event_slots
  for select to authenticated using (public.event_visible(event_id));
create policy slots_admin on public.event_slots
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- assignments & assignment_changes: hanya baca; tulis lewat RPC (security definer)
create policy assignments_select on public.assignments
  for select to authenticated using (public.event_visible(event_id));

create policy changes_select on public.assignment_changes
  for select to authenticated using (
    public.event_visible((select a.event_id from public.assignments a where a.id = assignment_a))
  );

-- unavailability: diri sendiri + admin baca; tulis diri sendiri
create policy unavailability_select on public.unavailability
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
create policy unavailability_write on public.unavailability
  for all to authenticated
  using (profile_id = auth.uid() and public.is_active_member())
  with check (profile_id = auth.uid() and public.is_active_member());

-- notifications: diri sendiri (tandai dibaca)
create policy notifications_select on public.notifications
  for select to authenticated using (profile_id = auth.uid());
create policy notifications_mark_read on public.notifications
  for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- audit_log: admin baca
create policy audit_select on public.audit_log
  for select to authenticated using (public.is_admin());

-- Tabel baru nanti tidak otomatis terbuka untuk anon.
alter default privileges in schema public revoke all on tables from anon;
