# Jadwal Komsos

Web app jadwal tugas tim Komsos (Komunikasi Sosial) paroki. Menggantikan spreadsheet + pesan WhatsApp:
anggota melihat jadwal dan menukar tugas langsung (tanpa persetujuan), admin menyusun, memindahkan,
dan menerbitkan jadwal bulanan. Tiap event punya 3 pos: Broadcast (OBS), Live Report (Sosmed),
Equipment (Perkap). Semua teks UI dalam Bahasa Indonesia.

## Wajib dibaca sebelum build / mengubah kode

1. **SPEC.md** — acuan utama: model data, aturan bisnis, RLS, RPC, halaman, kriteria penerimaan.
   Ikuti isinya; kalau ambigu atau bertentangan, tanya dulu, jangan menebak.
2. **SPEC.md → "Tahapan pengerjaan"** — kerjakan per milestone (M1–M6). Di awal tiap milestone tulis
   rencana singkat + daftar file, lalu tunggu persetujuan.
3. **README.md** — setup lokal, cara membuat akun, langkah deploy.
4. **supabase/migrations/** — skema & RLS yang sudah berjalan di produksi. Jangan ubah migrasi lama;
   perubahan skema selalu lewat file migrasi baru.

Progres: M1 (fondasi) dan M2 (lihat jadwal + ekspor teks WA/PNG/PDF) selesai. Berikutnya M3 (kelola jadwal admin).
Data contoh Nov–Des 2026 ada di produksi (`npm run seed-sample -- --hapus` untuk menghapus sebelum dipakai tim).

## Stack & lingkungan

- Svelte 5 (runes) + Vite + TypeScript, SPA statis dengan hash router sendiri (`src/lib/router.svelte.ts`).
  CSS biasa dengan variabel, tanpa library UI.
- Supabase project `mjqemeaurwpcqwfmnwyy` (Singapore): Postgres + RLS + RPC, Auth username/password
  (email sintetis `<username>@komsos.local`), Edge Function `admin-users`.
- Hosting: Cloudflare Workers static assets, auto-deploy dari `main`. Produksi: https://schedule-komsos.bedeng.workers.dev
- Windows + PowerShell: pakai `npx.cmd` / `npm.cmd` (execution policy memblokir `npx.ps1`).
- Supabase CLI ada di devDependencies; perintah ke project online butuh `--remote`
  (`npm run db:push`, `npm run fn:deploy`). Tidak ada Docker / Supabase lokal.
- TypeScript dikunci ke v6: svelte-check belum mendukung TS 7.

## Aturan teknis

- Keamanan ditegakkan di database (RLS + fungsi `security definer`), bukan hanya di frontend.
- `assignments` tidak boleh ditulis langsung; setiap perubahan petugas lewat RPC dan selalu menulis
  `assignment_changes`.
- Keahlian anggota tidak membatasi alokasi; hanya mengurutkan (yang punya keahlian tampil duluan).
- Waktu disimpan UTC, ditampilkan Asia/Jakarta (WIB).
- Target performa: JS awal < 100 KB gzip; halaman admin & ekspor dimuat lazy.
- Rahasia: secret key / service role hanya di `.env.local` (tidak di-commit) dan secret Edge Function.
  Variabel `VITE_*` ikut ke browser, jadi hanya URL + publishable key. Di Cloudflare, variabel `VITE_*`
  diisi sebagai **variabel build**, bukan variabel runtime.

## Cek sebelum commit

```bash
npm run check
npm test
npm run build
```

## Aturan commit & git

- **Jangan** menambahkan `Co-Authored-By: Claude ...` atau trailer atribusi AI apa pun di pesan commit.
- **Jangan** menyebut "Claude", "Claude Code", "AI", atau "Generated with ..." di judul maupun deskripsi
  commit, PR, atau tag.
- Author commit adalah pemilik repo (konfigurasi git lokal); jangan mengubahnya.
- Pesan commit dalam Bahasa Indonesia: judul singkat, deskripsi opsional berisi apa & kenapa.
