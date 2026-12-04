-- 0004 — Data awal yang dibutuhkan app (dijalankan juga di Supabase online lewat db push).
-- Anggota contoh dibuat lewat scripts/create-users.ts karena butuh akun Auth.

insert into public.positions (code, name, short_name, color, sort_order) values
  ('obs',    'Broadcast (OBS)',      'OBS',    '#b7e1cd', 1),
  ('sosmed', 'Live Report (Sosmed)', 'Sosmed', '#fff2cc', 2),
  ('perkap', 'Equipment (Perkap)',   'Perkap', '#d9d9d9', 3);

insert into public.settings (team_name, max_duties_per_month, rules_text, routine_template) values (
  'Komsos',
  4,
  E'Petugas yang ditunjuk bertanggung jawab atas jadwal tugas komsos yang telah diberikan.\nPetugas yang tidak dapat bertugas wajib mencari solusi sendiri untuk mengisi petugas di hari pelaksanaan.\nPetugas yang tidak memberi informasi ketidakhadiran atau tidak mencari solusi akan mendapat sanksi di bulan berikutnya.',
  '[
    {"rule": "first_friday",   "time": "19:00", "title": "Misa Jumat Pertama", "slots": {"obs": 2, "sosmed": 0, "perkap": 0}},
    {"rule": "every_saturday", "time": "18:00", "title": "Misa Sabtu Sore",    "slots": {"obs": 1, "sosmed": 1, "perkap": 1}},
    {"rule": "every_sunday",   "time": "08:00", "title": "Misa Minggu Pagi",   "slots": {"obs": 1, "sosmed": 1, "perkap": 1}}
  ]'::jsonb
);
