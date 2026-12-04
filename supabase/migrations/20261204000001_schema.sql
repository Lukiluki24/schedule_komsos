-- 0001 — Skema inti Jadwal Komsos (SPEC.md: Model data)

-- ENUM
create type public.user_role as enum ('admin', 'member');
create type public.event_kind as enum ('misa_rutin', 'misa_hari_raya', 'acara');
create type public.month_status as enum ('draft', 'published');
create type public.change_kind as enum ('swap', 'handover', 'admin_assign', 'admin_move', 'revert');

-- ANGGOTA
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,        -- 'MasDenny' (login tidak peka huruf besar/kecil)
  display_name text not null,           -- 'Mas Denny', 'Angga Jr'
  full_name text,
  whatsapp text,                        -- format 62812xxxx
  role public.user_role not null default 'member',
  is_active boolean not null default true,
  uses_default_password boolean not null default true,
  created_at timestamptz not null default now(),
  constraint username_format check (username ~ '^[A-Za-z0-9._-]{2,32}$')
);
create unique index profiles_username_lower on public.profiles (lower(username));

create table public.positions (
  id smallserial primary key,
  code text unique not null,            -- 'obs' | 'sosmed' | 'perkap'
  name text not null,                   -- 'Broadcast (OBS)'
  short_name text not null,             -- 'OBS'
  color text not null,                  -- warna header tabel
  sort_order smallint not null          -- urutan kolom & urutan nama di teks WA
);

create table public.member_positions (  -- keahlian anggota
  profile_id uuid references public.profiles on delete cascade,
  position_id smallint references public.positions on delete cascade,
  primary key (profile_id, position_id)
);

-- JADWAL
create table public.schedule_months (
  id serial primary key,
  year smallint not null check (year between 2000 and 2100),
  month smallint not null check (month between 1 and 12),
  status public.month_status not null default 'draft',
  published_at timestamptz,
  notes text,
  unique (year, month)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  month_id int not null references public.schedule_months on delete cascade,
  title text not null default 'Misa',
  kind public.event_kind not null default 'misa_rutin',
  starts_at timestamptz not null,       -- simpan UTC, tampilkan Asia/Jakarta
  location text,
  is_full_team boolean not null default false,
  is_cancelled boolean not null default false,
  notes text,                           -- kolom "Ket." (manual)
  created_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create index events_starts_at_idx on public.events (starts_at);
create index events_month_idx on public.events (month_id, starts_at);

create table public.event_slots (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events on delete cascade,
  position_id smallint not null references public.positions,
  required_count smallint not null default 1 check (required_count between 0 and 10),
  -- required_count = 0 berarti pos tidak diperlukan (sel merah)
  unique (event_id, position_id),
  unique (id, event_id)                 -- target FK komposit dari assignments
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null,
  event_id uuid not null references public.events on delete cascade, -- denormalisasi utk constraint
  profile_id uuid not null references public.profiles,
  original_profile_id uuid references public.profiles,   -- snapshot saat bulan diterbitkan
  is_changed boolean generated always as
    (original_profile_id is not null and profile_id <> original_profile_id) stored,
  marker_cleared boolean not null default false,  -- admin menyembunyikan penanda (FR-E6)
  last_changed_at timestamptz,
  last_changed_by uuid references public.profiles,
  created_at timestamptz not null default now(),
  -- slot harus milik event yang sama
  foreign key (slot_id, event_id) references public.event_slots (id, event_id) on delete cascade,
  -- 1 orang tidak boleh 2x di event yang sama; deferred agar tukar 2 orang di 1 event tetap bisa
  constraint assignments_event_profile_key unique (event_id, profile_id) deferrable initially deferred
);
create index assignments_slot_idx on public.assignments (slot_id);
create index assignments_profile_idx on public.assignments (profile_id);

-- RIWAYAT PERUBAHAN
create table public.assignment_changes (
  id uuid primary key default gen_random_uuid(),
  kind public.change_kind not null,
  actor_id uuid not null references public.profiles,
  assignment_a uuid not null references public.assignments on delete cascade,
  a_from uuid not null references public.profiles,
  a_to uuid not null references public.profiles,
  assignment_b uuid references public.assignments on delete cascade,  -- hanya untuk swap
  b_from uuid references public.profiles,
  b_to uuid references public.profiles,
  note text,
  reverted_by_change uuid references public.assignment_changes,
  created_at timestamptz not null default now(),
  check (kind <> 'swap' or assignment_b is not null)
);
create index assignment_changes_created_idx on public.assignment_changes (created_at desc);
create index assignment_changes_a_idx on public.assignment_changes (assignment_a);
create index assignment_changes_b_idx on public.assignment_changes (assignment_b);

-- PENDUKUNG
create table public.unavailability (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles on delete cascade,
  date_from date not null,
  date_to date not null check (date_to >= date_from),
  reason text
);
create index unavailability_profile_idx on public.unavailability (profile_id, date_from);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles on delete cascade,
  type text not null,                   -- 'assignment_swapped', 'assignment_handover', ...
  payload jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_profile_idx on public.notifications (profile_id, created_at desc);

create table public.audit_log (
  id bigserial primary key,
  actor_id uuid references public.profiles on delete set null,
  action text not null,                 -- 'create_event', 'publish_month', 'create_user', ...
  entity text not null,
  entity_id uuid,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);

create table public.settings (
  id boolean primary key default true check (id),  -- 1 baris saja
  team_name text not null default 'Komsos',
  max_duties_per_month int not null default 4,
  rules_text text,
  routine_template jsonb not null
);

-- ATURAN BISNIS DI LEVEL TABEL ------------------------------------------------

-- Profil dibuat otomatis saat akun Auth dibuat (Edge Function / skrip),
-- dari user_metadata { username, display_name }.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'username',
             split_part(new.email, '@', 1))
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Petugas: tidak melebihi required_count, slot required_count = 0 tidak bisa diisi,
-- anggota nonaktif tidak bisa dialokasikan. Deferred agar pindah/tukar dalam 1 transaksi aman.
create function public.check_assignment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_required smallint;
  v_count int;
begin
  -- baris bisa sudah terhapus saat trigger deferred dijalankan
  if not exists (select 1 from public.assignments where id = new.id) then
    return null;
  end if;

  if tg_op = 'INSERT' or new.profile_id is distinct from old.profile_id then
    if not exists (select 1 from public.profiles where id = new.profile_id and is_active) then
      raise exception 'Anggota nonaktif tidak bisa dialokasikan.' using errcode = 'P0001';
    end if;
  end if;

  select required_count into v_required from public.event_slots where id = new.slot_id;
  select count(*) into v_count from public.assignments where slot_id = new.slot_id;
  if v_required = 0 then
    raise exception 'Pos ini ditandai tidak diperlukan untuk event tersebut.' using errcode = 'P0001';
  end if;
  if v_count > v_required then
    raise exception 'Pos sudah penuh (maksimal % orang).', v_required using errcode = 'P0001';
  end if;
  return null;
end $$;

create constraint trigger assignments_check
  after insert or update of slot_id, profile_id on public.assignments
  deferrable initially deferred
  for each row execute function public.check_assignment();
