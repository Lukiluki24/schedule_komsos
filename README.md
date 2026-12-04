# Jadwal Komsos

Web app jadwal tugas tim Komsos (Komunikasi Sosial) paroki: lihat jadwal, tukar tugas langsung,
susun & terbitkan jadwal bulanan. Spesifikasi lengkap ada di [SPEC.md](SPEC.md).

Stack: Svelte 5 + Vite + TypeScript (SPA statis, hash routing) · Supabase (Postgres, Auth, RLS, RPC,
Edge Function) · Cloudflare (hosting statis).

## Prasyarat

- Node.js 22+ (dikembangkan dengan Node 26) dan npm
- Akun Supabase dan Cloudflare (free tier cukup)
- Supabase CLI sudah ikut sebagai devDependency (`npx supabase …`). Docker **tidak** wajib;
  development memakai project Supabase online.

## Setup lokal

```bash
npm install
cp .env.example .env.local      # lalu isi VITE_SUPABASE_ANON_KEY (Dashboard → Project Settings → API)
npm run dev                     # http://localhost:5173
```

Perintah lain:

| Perintah | Fungsi |
|---|---|
| `npm run check` | cek tipe (svelte-check) |
| `npm test` | unit test (Vitest) |
| `npm run build` | build produksi ke `dist/` |
| `npm run db:push` | jalankan migrasi `supabase/migrations/` ke project Supabase yang di-link |
| `npm run fn:deploy` | deploy Edge Function `admin-users` |
| `npm run create-users` | buat akun awal semua anggota |
| `npm run seed-sample` | isi jadwal contoh Nov–Des 2026 (terbit); `npm run seed-sample -- --hapus` untuk menghapus |

## Setup Supabase (sekali)

1. Buat project (region **Singapore**). Project saat ini: `mjqemeaurwpcqwfmnwyy`.
2. Hubungkan repo ke project, lalu jalankan migrasi:
   ```bash
   npx supabase login
   npx supabase link --project-ref mjqemeaurwpcqwfmnwyy
   npm run db:push
   ```
3. Dashboard → Authentication → Sign In / Providers:
   - matikan **Allow new users to sign up**
   - matikan **Confirm email**
   - biarkan provider **Email** aktif, panjang password minimal 6
   - **Site URL**: URL Cloudflare app (mis. `https://jadwal-komsos.pages.dev`)
4. Deploy Edge Function dan set secret service role:
   ```bash
   npm run fn:deploy
   npx supabase secrets set SERVICE_ROLE_KEY=<service_role key dari Dashboard>
   ```

> `service_role` key hanya boleh ada di secret Edge Function dan di `.env.local` laptop admin
> (untuk skrip akun). Jangan pernah diberi prefix `VITE_` dan jangan di-commit.

## Membuat akun anggota

Aturan akun: **username** = nama tampilan tanpa spasi (`Mas Denny` → `MasDenny`),
**password awal** = username diulang 3 kali (`MasDennyMasDennyMasDenny`). Login tidak peka huruf
besar/kecil: `MasDenny`, `masdenny`, dan `Mas Denny` sama saja.

**Daftar awal (sekali):** isi `SUPABASE_SERVICE_ROLE_KEY` di `.env.local`, cek daftar nama di
`scripts/create-users.ts`, lalu:

```bash
npm run create-users
```

Skrip aman dijalankan ulang; akun yang sudah ada dilewati. Lalu jadikan koordinator admin lewat
SQL Editor di Dashboard:

```sql
update public.profiles set role = 'admin' where lower(username) = 'lucky';
```

**Sesudahnya:** admin membuat/reset/nonaktifkan akun dari app (halaman Anggota, Milestone 5) yang
memanggil Edge Function `admin-users`.

## Deploy ke Cloudflare

Produksi: https://schedule-komsos.bedeng.workers.dev (Cloudflare Workers, auto-deploy dari `main`).

1. Cloudflare Dashboard → Workers & Pages → Create → import repo `schedule_komsos`.
2. Build command `npm run build`, output / assets directory `dist`. Node dikunci lewat `.node-version`.
3. **Variabel build** (bukan variabel runtime): Worker → Settings → **Build** → Variables and secrets:
   `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (publishable key). Vite menanam nilai ini saat build;
   variabel runtime Worker tidak terbaca oleh app statis.
4. Hash routing dipakai, jadi tidak perlu `_redirects` / SPA fallback.

## Keep-alive Supabase

Project free tier di-pause bila tidak aktif ±1 minggu. Workflow `.github/workflows/keep-alive.yml`
mem-ping database tiap 3 hari. Isi secret repo GitHub `SUPABASE_URL` dan `SUPABASE_ANON_KEY`
(Settings → Secrets and variables → Actions).

## Struktur

```
supabase/migrations/   skema, RLS, RPC, data awal (positions, settings)
supabase/functions/    Edge Function admin-users (kelola akun)
scripts/               create-users.ts
src/lib/               supabase client, router, session store, helper
src/routes/            halaman anggota; src/routes/admin/ dimuat lazy
tests/                 Vitest
```

## Progres milestone

- [x] M1 — Fondasi (setup, skema + RLS, login, Edge Function akun, layout)
- [x] M2 — Lihat jadwal (tabel + kartu, Tugas Saya, filter, ekspor teks WhatsApp + PNG/PDF)
- [ ] M3 — Kelola jadwal admin
- [ ] M4 — Tukar langsung & penanda
- [ ] M5 — Pelengkap
- [ ] M6 — Poles (PWA, offline, Lighthouse)
