# Master Prompt & Spesifikasi App Jadwal Komsos

Dec 4, 2026 · @Lucky Wijaya

## Cara pakai dokumen ini

App ini menggantikan jadwal tugas komsos yang sekarang dibuat di spreadsheet dan dibagikan lewat WhatsApp. Anggota bisa melihat jadwal dan mengajukan tukar. Admin menyusun, memindahkan, dan menyetujui jadwal.

1. Salin seluruh isi bagian **Master prompt** di bawah.
2. Tempel ke AI coding tool (Claude Code, Cursor, atau chat Claude) sebagai pesan pertama.
3. Ekspor dokumen ini ke Markdown, lalu simpan sebagai `SPEC.md` di root project. Master prompt menyuruh AI membaca file itu sebagai acuan detail.
4. Kerjakan per milestone (lihat bagian Tahapan pengerjaan). Jangan minta semua fitur sekaligus.
5. Putuskan dulu Pertanyaan terbuka di akhir dokumen, lalu perbarui spec sebelum mulai milestone terkait.

## Master prompt

Tempel teks ini apa adanya. Bagian dalam kurung siku boleh kamu sesuaikan.

```text
Kamu adalah senior full-stack engineer. Bantu saya membangun web app "Jadwal Komsos" untuk tim Komunikasi Sosial (Komsos) sebuah paroki Katolik. App ini dipakai untuk menjadwalkan petugas yang meliput/menyiarkan misa dan acara gereja.

## Acuan
Spesifikasi lengkap ada di file SPEC.md di root project. Baca SPEC.md sebelum menulis kode, dan ikuti isinya (model data, aturan bisnis, RLS, halaman, kriteria penerimaan). Kalau ada yang ambigu atau bertentangan, TANYA saya dulu, jangan menebak.

## Konteks domain
- Setiap jadwal (event) adalah misa atau acara pada tanggal dan jam tertentu, zona waktu Asia/Jakarta.
- Setiap event punya 3 pos tugas: Broadcast (OBS), Live Report (Sosmed), Equipment (Perkap). Satu pos bisa diisi lebih dari 1 orang, atau ditandai "tidak diperlukan".
- Event khusus (Natal, Paskah, Tahun Baru) bisa ditandai "FULL TIM KOMSOS": semua anggota aktif bertugas.
- Jadwal disusun per bulan, dikelompokkan per minggu (Minggu Pertama, Kedua, dst.), lalu diterbitkan.
- Kesepakatan tukar jadwal terjadi di WhatsApp. App hanya mencatat hasilnya, TANPA alur persetujuan.

## Peran
- Anggota: melihat jadwal, melihat tugas sendiri, langsung menukar/menyerahkan tugas MILIKNYA sendiri ke orang lain.
- Admin: semua hak anggota + membuat/mengubah/menghapus event, mengalokasikan, memindahkan, dan menukar tugas siapa pun, menerbitkan jadwal bulanan, mengelola akun anggota.

## Fitur inti
1. Lihat jadwal bulanan (tampilan tabel seperti spreadsheet lama + tampilan kartu untuk HP).
2. Tukar langsung: petugas atau admin menukar satu tugas dengan tugas orang lain, atau menyerahkannya ke orang lain sebagai pengganti. Perubahan langsung berlaku, tanpa persetujuan dan tanpa batas waktu selama event belum dimulai.
3. Penanda perubahan: setiap tugas yang berubah setelah jadwal terbit diberi warna berbeda + ikon, dan bisa diketuk untuk melihat siapa petugas semula, siapa yang mengubah, dan kapan.
4. Admin alokasi petugas ke pos tiap event.
5. Admin pindahkan petugas antar event/pos (drag-drop di desktop, menu pilih di HP).
6. Admin buat event baru (misa rutin atau acara khusus), termasuk generate misa rutin sebulan sekaligus.
7. Riwayat perubahan per bulan, dengan tombol "Kembalikan".
8. Ekspor jadwal ke teks WhatsApp dengan format persis seperti di SPEC.md, dan ke gambar/PDF tabel.

## Login
- Tanpa email dan tanpa Google. Akun dibuat manual oleh admin.
- Username = nama tampilan tanpa spasi (contoh: Lucky, MasDenny). Password awal = username diulang 3 kali (contoh: LuckyLuckyLucky).
- Supabase Auth tetap dipakai dengan email sintetis <username huruf kecil>@komsos.local yang tidak pernah dilihat pengguna. Signup publik dan konfirmasi email dimatikan.
- Pembuatan akun dan reset password lewat Supabase Edge Function yang hanya bisa dipanggil admin.

## Stack (wajib)
- Frontend: Svelte 5 (runes) + Vite + TypeScript, SPA statis. Routing ringan (svelte-spa-router atau SvelteKit adapter-static).
- Backend: Supabase (Postgres, Auth, RLS, Realtime, RPC/Postgres function, 1 Edge Function untuk kelola akun). Tanpa server sendiri.
- Styling: CSS biasa atau Tailwind dengan purge. JANGAN pakai library UI besar.
- Tanggal: Intl API bawaan atau date-fns (tree-shaken). JANGAN pakai moment.js.
- Deploy: Cloudflare Pages/Workers static assets dari GitHub.

## Batasan non-fungsional
- Harus ringan di HP low-end: JS awal < 100 KB gzip, LCP < 2,5 detik di 4G lambat.
- Mobile-first, bisa dipasang sebagai PWA, tampilan jadwal tetap terbaca saat offline (cache terakhir).
- Semua teks UI dalam Bahasa Indonesia.
- Keamanan ditegakkan di database lewat RLS dan Postgres function, BUKAN hanya di frontend. Key anon boleh terlihat; service_role key hanya boleh ada di Edge Function, tidak di frontend atau repo.
- Perubahan yang menyentuh banyak baris (tukar, pindah petugas, generate bulan, kembalikan perubahan) dilakukan dalam 1 Postgres function (transaksi) agar atomik dan selalu tercatat di riwayat.

## Cara kerja yang saya minta
- Kerjakan per milestone sesuai SPEC.md. Di awal tiap milestone, tuliskan rencana singkat dan daftar file yang akan dibuat/diubah, lalu tunggu persetujuan saya.
- Semua perubahan skema database dalam bentuk file migrasi SQL di supabase/migrations/, termasuk RLS policy dan seed data contoh.
- Sertakan langkah setup lokal, cara membuat akun anggota, dan langkah deploy di README.md.
- Tulis test untuk aturan bisnis penting (hak tukar, bentrok jadwal, penanda perubahan, format teks WhatsApp).
- Kode rapi, komponen kecil, beri komentar hanya di bagian yang tidak jelas.

Mulai dengan Milestone 1. Pertama, ringkas pemahamanmu atas SPEC.md dalam 10 poin dan sebutkan pertanyaan yang perlu saya jawab.
```

## Konteks & istilah

App harus mengikuti cara tim menyusun jadwal sekarang: per bulan, dikelompokkan per minggu, dengan 3 pos tugas per jadwal.

| Istilah | Arti di app | Contoh dari jadwal sekarang |
| --- | --- | --- |
| Event | Satu misa atau acara pada tanggal + jam tertentu | Sabtu 7 Nov 2026 18:00 |
| Pos Broadcast (OBS) | Operator siaran live streaming | Lucky, Kevin |
| Pos Live Report (Sosmed) | Peliput untuk media sosial | Cicil, Elisabeth |
| Pos Equipment (Perkap) | Penanggung jawab perlengkapan | Mas Denny, Mas Angga |
| Pos tidak diperlukan | Pos sengaja dikosongkan untuk event itu (sel merah di spreadsheet) | Jumat 6 Nov: hanya OBS (Lucky & Kevin) |
| FULL TIM KOMSOS | Semua anggota aktif bertugas | 24, 25, 31 Des 2026 |
| Belum ditentukan | Event sudah ada tapi petugas belum diisi, ditampilkan "(?)" | 1 Jan 2027 |
| Kelompok minggu | Pengelompokan tampilan: Minggu Pertama s/d Keempat/Kelima (aturan di bawah) | Minggu Kedua = 14–15 Nov |
| Ket. | Catatan bebas per event | "-" |

**Pola jadwal rutin** (dari contoh November–Desember 2026):

- Sabtu 18:00 (misa sore) dan Minggu 08:00 (misa pagi), setiap minggu.
- Jumat pertama 19:00, biasanya hanya pos OBS.
- Hari raya ditambahkan manual oleh admin (Malam Natal, Natal, Malam Tahun Baru, dll.).
- Hari Minggu ditampilkan dengan teks merah di tabel.

**Aturan kelompok minggu & kepemilikan bulan** (diputuskan 4 Des 2026):

- Satu "minggu" = **Senin–Minggu** (tanggal WIB). Kelompok diberi nomor urut mulai dari minggu pertama yang punya event di jadwal bulan itu: Minggu Pertama, Kedua, Ketiga, Keempat, Kelima, Keenam.
- Event menjadi milik jadwal bulan sesuai `events.month_id`, bukan sekadar tanggalnya. Saat generate, **akhir pekan yang terbelah dua bulan ikut bulan hari Sabtunya**: Sab 31 Okt + Min 1 Nov 2026 → jadwal Oktober; Sab 2 + Min 3 Jan 2027 → jadwal Januari.
- Admin boleh memasukkan event bulan berikutnya ke jadwal bulan ini (mis. 1 Jan 2027 di jadwal Desember 2026). Event itu ikut dikelompokkan dengan aturan Senin–Minggu yang sama.
- Contoh Desember 2026: Pertama = 4, 5, 6 · Kedua = 12, 13 · Ketiga = 19, 20 · Keempat = 24, 25, 26, 27 · Kelima = 31 Des, 1 Jan.

**Urutan nama di format WhatsApp** selalu OBS, lalu Sosmed, lalu Perkap. Contoh `Tanggal 5 Desember 2026: Kevin, Cicil, Mas Angga` berarti Kevin di OBS, Cicil di Sosmed, Mas Angga di Perkap.

**Tata tertib petugas** (ditampilkan di bawah tabel dan di halaman jadwal):

1. Petugas yang ditunjuk bertanggung jawab atas jadwal tugas komsos yang telah diberikan.
2. Petugas yang tidak dapat bertugas wajib mencari solusi sendiri untuk mengisi petugas di hari pelaksanaan.
3. Petugas yang tidak memberi informasi ketidakhadiran atau tidak mencari solusi akan mendapat sanksi di bulan berikutnya.

Aturan nomor 2 inilah alasan fitur tukar jadwal: anggota sepakat tukar di WhatsApp, lalu langsung mencatatnya di app tanpa perlu persetujuan.

## Peran pengguna & hak akses

Ada 2 peran. Tamu tanpa login tidak bisa melihat apa pun, kecuali kalau tim memilih membuka jadwal publik (lihat Pertanyaan terbuka).

| Aksi | Anggota | Admin |
| --- | --- | --- |
| Lihat jadwal bulan yang sudah diterbitkan | Ya | Ya |
| Lihat jadwal draft (belum diterbitkan) | Tidak | Ya |
| Lihat "Tugas Saya" | Ya | Ya |
| Tukar tugas MILIKNYA dengan tugas orang lain | Ya, langsung berlaku | Ya |
| Serahkan tugas MILIKNYA ke orang lain (pengganti) | Ya, langsung berlaku | Ya |
| Tukar / ganti petugas di tugas milik orang lain | Tidak | Ya |
| Kembalikan (undo) perubahan | Hanya perubahan yang ia buat sendiri | Semua |
| Lihat riwayat perubahan bulan terbit | Ya | Ya |
| Isi ketersediaan (tanggal tidak bisa bertugas) | Ya | Ya |
| Ganti password sendiri | Ya | Ya |
| Buat, ubah, batalkan, hapus event | Tidak | Ya |
| Generate misa rutin satu bulan | Tidak | Ya |
| Alokasikan petugas ke pos | Tidak | Ya |
| Pindahkan petugas antar event/pos | Tidak | Ya |
| Terbitkan / tarik kembali jadwal bulanan | Tidak | Ya |
| Kelola akun (buat, reset password, nonaktifkan, ubah peran, set pos keahlian) | Tidak | Ya |
| Hapus penanda perubahan | Tidak | Ya |
| Ekspor teks WhatsApp / gambar / PDF | Ya (bulan terbit) | Ya |

Admin juga bisa tercatat sebagai petugas. Satu akun bisa admin sekaligus anggota yang bertugas.

## Kebutuhan fungsional

Setiap kebutuhan punya ID agar mudah dirujuk saat meminta AI mengerjakan atau memperbaiki fitur.

### A. Penjadwalan (lihat jadwal)

- **FR-A1** Halaman Jadwal menampilkan satu bulan, default bulan berjalan, dengan tombol bulan sebelum/berikutnya.
- **FR-A2** Tampilan tabel (desktop): kolom Tanggal/Hari, Jam, Broadcast (OBS), Live Report (Sosmed), Equipment (Perkap), Ket. Baris dikelompokkan per minggu dengan header berwarna "Minggu Pertama", "Minggu Kedua", dst.
- **FR-A3** Tampilan kartu (HP, lebar < 640 px): satu kartu per event berisi tanggal, jam, judul, dan nama per pos.
- **FR-A4** Pos yang tidak diperlukan ditampilkan sebagai sel abu/merah bertanda "—". Pos yang belum terisi ditampilkan "(?)" dengan warna peringatan.
- **FR-A5** Event FULL TIM menampilkan "FULL TIM KOMSOS" melintasi ketiga kolom pos.
- **FR-A6** Nama pengguna yang sedang login di-highlight di tabel.
- **FR-A7** Halaman Tugas Saya: daftar tugas mendatang milik pengguna, urut dari terdekat, dengan tombol "Tukar".
- **FR-A8** Filter cepat: semua / hanya tugas saya / hanya yang belum terisi (admin) / hanya yang berubah.
- **FR-A9** Perubahan jadwal muncul tanpa reload (Supabase Realtime) untuk pengguna yang sedang membuka halaman.

### B. Tukar jadwal langsung

- **FR-B1** Tukar tidak memerlukan persetujuan siapa pun. Kesepakatan dibuat di WhatsApp; app hanya mencatat hasilnya dan langsung berlaku.
- **FR-B2** Dari tugas miliknya yang event-nya belum dimulai, anggota menekan "Tukar" lalu memilih:
  - **Tukar dengan tugas orang lain**: memilih satu tugas milik anggota lain (event mana pun di bulan terbit yang belum dimulai); kedua tugas bertukar orang.
  - **Serahkan ke orang lain**: memilih anggota pengganti yang mengambil alih tugasnya tanpa tukar balik.
- **FR-B3** Admin bisa melakukan hal yang sama pada tugas siapa pun, dari halaman Jadwal atau Susun Jadwal.
- **FR-B4** Tidak ada batas waktu pengajuan. Satu-satunya batas: event yang sudah dimulai tidak bisa diubah oleh anggota (admin tetap bisa, untuk koreksi).
- **FR-B5** Pilihan orang/tugas tujuan hanya menampilkan anggota aktif. Anggota yang punya keahlian di pos itu ditampilkan lebih dulu (seperti FR-C1), tetapi semua anggota aktif bisa dipilih. Peringatan (bukan blokir) bila tujuan menandai tidak tersedia atau jadi bertugas 2 kali dalam 1 hari. Blokir bila hasilnya membuat 1 orang 2 kali di event yang sama.
- **FR-B6** Sebelum disimpan, tampil ringkasan "Sebelum → Sesudah" untuk kedua tugas. Catatan/alasan opsional.
- **FR-B7** Setelah disimpan: jadwal langsung berubah untuk semua (Realtime), sel diberi penanda perubahan (lihat bagian E), dan orang yang tugasnya ikut berubah menerima notifikasi in-app.
- **FR-B8** Tombol "Kirim ke WhatsApp" setelah simpan membuka `wa.me` dengan teks siap kirim, mis. "Jadwal 5 Des 2026 18:00 (OBS) sekarang Dalton, menggantikan Kevin."
- **FR-B9** Pembuat perubahan bisa menekan "Kembalikan" pada riwayat selama event belum dimulai; admin bisa mengembalikan perubahan siapa pun. Kembalikan juga tercatat di riwayat.

### C. Alokasi jadwal (admin)

- **FR-C1** Admin mengklik sel pos lalu memilih satu atau lebih anggota dari daftar. Admin bisa mengalokasikan **anggota aktif mana pun** ke pos mana pun; keahlian tidak membatasi. Keahlian hanya menentukan urutan: daftar dibagi dua kelompok, **"Punya keahlian di pos ini"** di atas dan **"Lainnya"** di bawah; di dalam tiap kelompok diurutkan dari yang paling sedikit bertugas bulan itu, lalu nama.
- **FR-C2** Peringatan (bukan blokir) bila: anggota menandai tidak tersedia, anggota bertugas di 2 event dalam 1 hari, atau anggota sudah melebihi batas tugas per bulan. Tidak punya keahlian di pos itu **bukan** peringatan.
- **FR-C3** Blokir bila: orang yang sama 2 kali di event yang sama, atau anggota nonaktif.
- **FR-C4** Panel rekap di samping tabel: jumlah tugas per anggota bulan ini, per pos.
- **FR-C5** Tombol "Salin pola bulan lalu": mengisi event bulan ini dengan rotasi petugas bulan sebelumnya sebagai draft.
- **FR-C6** (Opsional, milestone akhir) Tombol "Isi otomatis": algoritma rotasi yang meratakan jumlah tugas, mengutamakan anggota yang punya keahlian di pos itu dan mematuhi ketersediaan. Hasilnya draft yang bisa diedit.

### D. Pindahkan jadwal (admin)

- **FR-D1** Desktop: drag-drop nama dari satu sel ke sel lain (event atau pos lain). HP: menu "Pindahkan ke…" lalu pilih event dan pos.
- **FR-D2** Pindah ke sel yang sudah terisi menawarkan dua pilihan: tukar posisi atau tambahkan.
- **FR-D3** Admin bisa memindahkan seluruh event ke tanggal/jam lain (misa diundur) beserta petugasnya.
- **FR-D4** Setiap pemindahan pada bulan yang sudah terbit tercatat di riwayat, diberi penanda perubahan, dan memberi notifikasi ke anggota yang terdampak.

### E. Penanda & riwayat perubahan

- **FR-E1** Setiap tugas yang berubah SETELAH bulannya diterbitkan (tukar, serahkan, pindah, ganti oleh admin) diberi penanda: latar sel biru muda + ikon ⇄ di samping nama. Perubahan saat bulan masih draft tidak ditandai.
- **FR-E2** Mengetuk/hover nama bertanda menampilkan: petugas semula (sesuai jadwal saat terbit), diubah oleh siapa, kapan, jenis perubahan, dan catatan.
- **FR-E3** Bila tugas berubah lagi, penanda tetap dan "petugas semula" tetap mengacu ke jadwal saat terbit. Bila tugas dikembalikan ke petugas semula, penanda hilang otomatis.
- **FR-E4** Keterangan warna di atas tabel: "Biru = berubah dari jadwal awal". Kolom Ket. otomatis berisi ringkasan, mis. "OBS: Kevin → Dalton".
- **FR-E5** Halaman Riwayat: daftar semua perubahan bulan yang dipilih, terbaru di atas, dengan filter "hanya yang menyangkut saya" dan tombol Kembalikan (sesuai hak di FR-B9).
- **FR-E6** Admin bisa menghapus penanda pada satu sel atau satu bulan (mis. setelah jadwal final dibagikan ulang) tanpa menghapus riwayatnya.
- **FR-E7** Ekspor gambar/PDF ikut menampilkan warna penanda. Ekspor teks WhatsApp punya pilihan "Tandai perubahan" (default mati) yang menambahkan `*` setelah nama yang berubah dan catatan kaki `*) pengganti`.

### F. Buat jadwal misa/acara (admin)

- **FR-F1** Form event: judul (default "Misa"), jenis (Misa rutin / Misa hari raya / Acara), tanggal, jam, lokasi (default gereja paroki), FULL TIM ya/tidak, pos yang diperlukan dan jumlah orang per pos (default 1), catatan.
- **FR-F2** Generate bulan: admin memilih bulan dan template rutin (default: setiap Sabtu 18:00 dan Minggu 08:00, Jumat pertama 19:00 hanya OBS 2 orang). Event dibuat sebagai draft; tanggal yang sudah punya event tidak diduplikasi.
- **FR-F3** Template rutin bisa diubah di Pengaturan (hari, jam, pos yang diperlukan, jumlah orang).
- **FR-F4** Event bisa dibatalkan (tetap tampil dicoret) atau dihapus (hanya bila belum terbit).
- **FR-F5** Event FULL TIM tidak memerlukan alokasi per pos; semua anggota aktif dianggap bertugas dan muncul di Tugas Saya masing-masing.

### G. Terbit & ekspor

- **FR-G1** Jadwal per bulan berstatus Draft atau Terbit. Anggota hanya melihat bulan yang terbit.
- **FR-G2** Ekspor teks WhatsApp persis format ini (contoh output yang benar). Contoh ini **potongan**: tanggal 19–20, 25–27, dan 31 Des dihilangkan; pada jadwal lengkap, 24 Des (Minggu Keempat) dan 1 Jan (Minggu Kelima) dipisah baris kosong.

```text
---JADWAL DESEMBER 2026---

Tanggal 4 Desember 2026: Lucky, Kevin
Tanggal 5 Desember 2026: Kevin, Cicil, Mas Angga
Tanggal 6 Desember 2026: Angga Jr, Frishy, Mas Denny

Tanggal 12 Desember 2026: Dalton, Jansen, Mas Denny
Tanggal 13 Desember 2026: Lucky, Elsa, Mas Angga

Tanggal 24 Desember 2026: FULL TIM KOMSOS
Tanggal 1 Januari 2027: (?)
```

- **FR-G3** Aturan format: judul `---JADWAL <BULAN KAPITAL> <TAHUN>---`; satu baris per event; nama urut OBS, Sosmed, Perkap dipisah ", "; pos tidak diperlukan dilewati; pos kosong ditulis "(?)"; baris kosong di antara kelompok minggu; event yang jatuh di bulan berikutnya tetap ikut bila admin menyertakannya. Bila satu tanggal punya 2 event, tambahkan jam: `Tanggal 24 Desember 2026 (18:00): …`.
- **FR-G4** Tombol "Salin" menyalin teks ke clipboard; tombol "Bagikan" memakai Web Share API di HP.
- **FR-G5** Ekspor gambar PNG dan PDF dari tampilan tabel, dengan judul "SHIFT SCHEDULE / JADWAL TUGAS KOMSOS", nama bulan, header pos berwarna, dan tata tertib di bawahnya, mirip spreadsheet saat ini. Library ekspor dimuat lazy, hanya saat tombol ditekan.

### H. Anggota & pengaturan

- **FR-H1** Admin membuat akun manual: username = nama tampilan tanpa spasi (mis. MasDenny), password awal = username diulang 3 kali (mis. MasDennyMasDennyMasDenny). Anggota login dengan username + password; username tidak peka huruf besar/kecil. Admin bisa reset password ke pola awal.
- **FR-H2** Profil: nama tampilan (mis. "Mas Denny", "Angga Jr"), nomor WhatsApp, pos keahlian (boleh lebih dari satu), status aktif.
- **FR-H3** Anggota mengisi Ketersediaan: tanggal atau rentang tanggal tidak bisa bertugas, dengan alasan opsional.
- **FR-H4** Pengaturan: nama paroki/tim, template misa rutin, batas tugas per anggota per bulan, teks tata tertib.

### I. Notifikasi & log

- **FR-I1** Notifikasi in-app (ikon lonceng) untuk: tugasmu ditukar atau diserahkan oleh orang lain, tugasmu dipindahkan admin, perubahanmu dikembalikan, jadwal diterbitkan.
- **FR-I2** Pengingat H-1 untuk petugas lewat notifikasi in-app; push notification PWA opsional di milestone akhir.
- **FR-I3** Log audit mencatat siapa mengubah apa dan kapan untuk event dan alokasi; perubahan petugas dicatat di riwayat perubahan (FR-E5).

## Alur tukar jadwal

Tukar langsung berlaku setelah disimpan, tanpa persetujuan rekan maupun admin. Kesepakatan sudah terjadi di WhatsApp.

1. Petugas (atau admin) membuka tugas di Tugas Saya atau di tabel Jadwal, lalu menekan **Tukar**.
2. Memilih jenis: **Tukar dengan tugas orang lain** atau **Serahkan ke orang lain**.
3. Memilih tugas atau orang tujuan. Anggota dengan keahlian di pos itu tampil paling atas. App menampilkan peringatan bila ada (ketersediaan, 2 tugas sehari).
4. Mengecek ringkasan "Sebelum → Sesudah", mengisi catatan bila perlu, lalu **Simpan**.
5. Jadwal langsung berubah untuk semua orang, sel diberi penanda biru + ⇄, perubahan masuk Riwayat, dan orang yang tugasnya ikut berubah menerima notifikasi.
6. Bila salah, pembuat perubahan atau admin menekan **Kembalikan** di Riwayat.

| Jenis perubahan (`change_kind`) | Dibuat oleh | Contoh |
| --- | --- | --- |
| `swap` | Petugas salah satu tugas, atau admin | Kevin (5 Des, OBS) ⇄ Dalton (12 Des, OBS) |
| `handover` | Petugas tugas itu, atau admin | Tugas Cicil 5 Des diserahkan ke Yaya |
| `admin_assign` | Admin | Admin mengganti petugas langsung dari tabel |
| `admin_move` | Admin | Admin memindahkan Jansen ke event/pos lain |
| `revert` | Pembuat perubahan asal, atau admin | Mengembalikan perubahan sebelumnya |

## Model data

Delapan tabel inti ditambah tiga tabel pendukung cukup untuk semua fitur. Petugas disimpan per baris di `assignments`, bukan sebagai teks nama, supaya tukar dan rekap bisa dihitung.

| Tabel | Isi | Relasi penting |
| --- | --- | --- |
| `profiles` | Anggota: username, nama tampilan, WA, peran, keahlian, aktif | 1:1 dengan `auth.users` |
| `positions` | Pos tugas: OBS, Sosmed, Perkap (bisa ditambah) | — |
| `schedule_months` | Status per bulan: draft / terbit | 1 bulan punya banyak event |
| `events` | Misa/acara: waktu, judul, jenis, FULL TIM | milik 1 `schedule_months` |
| `event_slots` | Pos yang diperlukan per event + jumlah orang | event × position |
| `assignments` | Siapa bertugas di pos mana pada event mana + petugas semula saat terbit | slot × profile |
| `assignment_changes` | Riwayat setiap perubahan petugas (tukar, serahkan, pindah, kembalikan) | menunjuk 1–2 assignment |
| `unavailability` | Tanggal anggota tidak bisa bertugas | milik 1 profile |
| `notifications`, `audit_log`, `settings` | Pendukung | — |

```sql
-- ENUM
create type user_role as enum ('admin', 'member');
create type event_kind as enum ('misa_rutin', 'misa_hari_raya', 'acara');
create type month_status as enum ('draft', 'published');
create type change_kind as enum ('swap', 'handover', 'admin_assign', 'admin_move', 'revert');

-- ANGGOTA
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,        -- 'MasDenny' (login tidak peka huruf besar/kecil)
  display_name text not null,           -- 'Mas Denny', 'Angga Jr'
  full_name text,
  whatsapp text,                        -- format 62812xxxx
  role user_role not null default 'member',
  is_active boolean not null default true,
  uses_default_password boolean not null default true, -- untuk banner pengingat ganti password
  created_at timestamptz not null default now()
);
create unique index profiles_username_lower on profiles (lower(username));

create table positions (
  id smallserial primary key,
  code text unique not null,            -- 'obs' | 'sosmed' | 'perkap'
  name text not null,                   -- 'Broadcast (OBS)'
  color text not null,                  -- warna header tabel
  sort_order smallint not null          -- urutan kolom & urutan nama di teks WA
);

create table member_positions (          -- keahlian anggota
  profile_id uuid references profiles on delete cascade,
  position_id smallint references positions,
  primary key (profile_id, position_id)
);

-- JADWAL
create table schedule_months (
  id serial primary key,
  year smallint not null,
  month smallint not null check (month between 1 and 12),
  status month_status not null default 'draft',
  published_at timestamptz,
  notes text,
  unique (year, month)
);

create table events (
  id uuid primary key default gen_random_uuid(),
  month_id int not null references schedule_months on delete cascade,
  title text not null default 'Misa',
  kind event_kind not null default 'misa_rutin',
  starts_at timestamptz not null,       -- simpan UTC, tampilkan Asia/Jakarta
  location text,
  is_full_team boolean not null default false,
  is_cancelled boolean not null default false,
  notes text,                           -- kolom "Ket." (manual)
  created_by uuid references profiles,
  created_at timestamptz not null default now()
);
create index on events (starts_at);

create table event_slots (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events on delete cascade,
  position_id smallint not null references positions,
  required_count smallint not null default 1 check (required_count between 0 and 10),
  -- required_count = 0 berarti pos tidak diperlukan (sel merah)
  unique (event_id, position_id)
);

create table assignments (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null references event_slots on delete cascade,
  event_id uuid not null references events on delete cascade, -- denormalisasi utk constraint
  profile_id uuid not null references profiles,
  original_profile_id uuid references profiles,   -- diisi saat bulan diterbitkan (snapshot)
  is_changed boolean generated always as
    (original_profile_id is not null and profile_id <> original_profile_id) stored,
  marker_cleared boolean not null default false,  -- admin menyembunyikan penanda (FR-E6)
  last_changed_at timestamptz,
  last_changed_by uuid references profiles,
  created_at timestamptz not null default now(),
  unique (event_id, profile_id)          -- 1 orang tidak boleh 2x di event yang sama
);

-- RIWAYAT PERUBAHAN
create table assignment_changes (
  id uuid primary key default gen_random_uuid(),
  kind change_kind not null,
  actor_id uuid not null references profiles,     -- siapa yang menekan Simpan
  -- tugas pertama
  assignment_a uuid not null references assignments on delete cascade,
  a_from uuid not null references profiles,
  a_to uuid not null references profiles,
  -- tugas kedua (hanya untuk swap)
  assignment_b uuid references assignments on delete cascade,
  b_from uuid references profiles,
  b_to uuid references profiles,
  note text,
  reverted_by_change uuid references assignment_changes, -- diisi bila sudah dikembalikan
  created_at timestamptz not null default now(),
  check (kind <> 'swap' or assignment_b is not null)
);
create index on assignment_changes (created_at desc);

-- PENDUKUNG
create table unavailability (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles on delete cascade,
  date_from date not null,
  date_to date not null check (date_to >= date_from),
  reason text
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles on delete cascade,
  type text not null,                   -- 'assignment_swapped', 'assignment_handover', ...
  payload jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table audit_log (
  id bigserial primary key,
  actor_id uuid references profiles,
  action text not null,                 -- 'create_event', 'publish_month', 'create_user', ...
  entity text not null,
  entity_id uuid,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

create table settings (
  id boolean primary key default true check (id),  -- 1 baris saja
  team_name text not null default 'Komsos',
  max_duties_per_month int not null default 4,
  rules_text text,
  routine_template jsonb not null                 -- lihat contoh di bawah
);
```

Contoh `routine_template` untuk generate bulan:

```json
[
  {"rule": "first_friday", "time": "19:00", "title": "Misa Jumat Pertama", "slots": {"obs": 2, "sosmed": 0, "perkap": 0}},
  {"rule": "every_saturday", "time": "18:00", "title": "Misa Sabtu Sore", "slots": {"obs": 1, "sosmed": 1, "perkap": 1}},
  {"rule": "every_sunday", "time": "08:00", "title": "Misa Minggu Pagi", "slots": {"obs": 1, "sosmed": 1, "perkap": 1}}
]
```

Seed awal: 3 baris `positions` (OBS warna hijau, Sosmed kuning, Perkap abu) dan 1 baris `settings`. Anggota contoh untuk development: Lucky, Kevin, Dalton, Angga Jr, Cicil, Elisabeth/Elsa, Jansen, Frishy, Yaya, Ka Tiara, Mas Denny, Mas Angga.

## Keamanan & aturan bisnis

Semua aturan ditegakkan di database. Frontend hanya menampilkan pesan, karena key `anon` Supabase terlihat oleh siapa pun yang membuka app.

### Autentikasi

- Login dengan **username + password**, tanpa email dan tanpa Google. Akun dibuat manual oleh admin.
- Pola akun: username = nama tampilan tanpa spasi (`Mas Denny` → `MasDenny`, `Ka Tiara` → `KaTiara`); password awal = username diulang 3 kali (`MasDennyMasDennyMasDenny`).
- Supabase Auth tetap dipakai dengan email sintetis: frontend mengubah username menjadi `lower(username tanpa spasi)@komsos.local`, lalu memanggil `signInWithPassword`. Pengguna tidak pernah melihat email ini.
- Pengaturan Supabase Auth: signup publik dimatikan, konfirmasi email dimatikan, panjang password minimal 6.
- Akun dibuat lewat Edge Function `admin-users` (aksi: `create`, `reset_password` ke pola awal, `set_active`, `set_role`). Function memakai `service_role` dari secret dan menolak pemanggil yang bukan admin. Untuk daftar awal, skrip `scripts/create-users.ts` membuat semua akun sekaligus dari array nama.
- Admin pertama dibuat dengan skrip tersebut, lalu `role` diubah ke `admin` lewat SQL editor.
- Ganti password di halaman Profil (`auth.updateUser`), lalu RPC `mark_password_changed()` mematikan `uses_default_password`. Selama masih memakai password awal, tampil banner pengingat (tidak dipaksa).
- Sesi disimpan lama (refresh token) agar anggota tidak perlu sering login di HP.
- Helper: `create function is_admin() returns boolean` yang membaca `profiles.role` untuk `auth.uid()`, `security definer`, `stable`.

### Row Level Security (aktif di SEMUA tabel)

| Tabel | Baca | Tulis |
| --- | --- | --- |
| `profiles` | Semua pengguna login | Diri sendiri (nama tampilan, WA saja); admin lewat Edge Function/RPC |
| `positions`, `settings` | Semua pengguna login (`positions` juga `anon`, untuk ping keep-alive) | Admin |
| `schedule_months` | Login: yang `published`; admin: semua | Admin |
| `events`, `event_slots` | Login: bila bulannya `published`; admin: semua | Admin |
| `assignments` | Login: bila bulannya `published`; admin: semua | TIDAK ADA tulis langsung, termasuk admin dari frontend; hanya lewat RPC |
| `assignment_changes` | Login: bila bulannya `published`; admin: semua | Hanya lewat RPC |
| `unavailability` | Diri sendiri + admin | Diri sendiri |
| `notifications` | Diri sendiri | Diri sendiri (tandai dibaca); insert lewat RPC |
| `audit_log` | Admin | Hanya trigger/RPC |

### Postgres function (RPC)

Semua `security definer`, cek `auth.uid()` dan peran di awal, dijalankan dalam satu transaksi.

| Function | Dipanggil oleh | Yang dilakukan |
| --- | --- | --- |
| `swap_assignments(assignment_a, assignment_b, note?)` | Petugas salah satu tugas, atau admin | Cek: pemanggil pemilik `a` atau `b` (atau admin), kedua event belum dimulai (admin dikecualikan), bulan terbit (admin dikecualikan), tidak bentrok. Tukar `profile_id`, isi `last_changed_*`, tulis `assignment_changes` (`swap`), kirim notifikasi ke pihak lain. |
| `handover_assignment(assignment_id, to_profile, note?)` | Petugas tugas itu, atau admin | Cek yang sama; ganti orang; tulis `handover`; notifikasi ke penerima. |
| `admin_set_assignment(slot_id, profile_id, replace_assignment_id?)` | Admin | Isi atau ganti petugas di slot; tulis `admin_assign` bila bulan sudah terbit. |
| `move_assignment(assignment_id, target_slot_id, mode)` | Admin | Pindah atau tukar posisi (`mode` = `move` / `swap`); tulis `admin_move` bila bulan sudah terbit. |
| `revert_change(change_id)` | Pembuat perubahan, atau admin | Gagal bila tugas sudah berubah lagi sesudahnya. Kembalikan nilai `from`, tulis `revert`, isi `reverted_by_change`. |
| `clear_markers(month_id?, assignment_id?)` | Admin | Set `marker_cleared = true`; riwayat tetap. |
| `generate_month(year, month)` | Admin | Buat `schedule_months`, event dan slot dari template; lewati tanggal yang sudah punya event. |
| `copy_previous_month(year, month)` | Admin | Isi alokasi draft dari rotasi bulan lalu. |
| `publish_month(month_id, publish, reset_markers?)` | Admin | Ubah status. Terbit pertama kali (atau `reset_markers = true`): salin `profile_id` ke `original_profile_id` sebagai jadwal awal. Notifikasi ke semua anggota. |
| `mark_password_changed()` | Diri sendiri | Set `uses_default_password = false`. |

### Aturan bisnis yang wajib diuji

1. Satu orang tidak boleh 2 kali di event yang sama. Constraint unik dibuat `deferrable initially deferred` agar tukar dua orang di event yang sama tetap bisa.
2. Jumlah petugas per slot tidak melebihi `required_count`; slot dengan `required_count = 0` tidak bisa diisi.
3. Anggota hanya bisa mengubah tugas miliknya sendiri (pada tukar: salah satu dari dua tugas), hanya untuk event yang belum dimulai di bulan terbit. Tidak ada batas waktu lain dan tidak ada persetujuan.
4. Setiap perubahan petugas lewat RPC dan SELALU menulis 1 baris `assignment_changes`; tidak ada jalur update langsung ke `assignments`.
5. Penanda perubahan = `is_changed and not marker_cleared`. Dikembalikan ke petugas semula = penanda hilang otomatis.
6. `revert_change` gagal dengan pesan jelas bila salah satu tugas sudah berubah lagi setelah perubahan itu.
7. Anggota nonaktif tidak bisa login, tidak bisa dialokasikan, dan tidak muncul sebagai pilihan tukar/pengganti.
8. Semua waktu disimpan dalam UTC dan ditampilkan dalam Asia/Jakarta (WIB).

## Halaman & UI

App punya 6 halaman untuk anggota dan 3 tambahan untuk admin. Navigasi bawah (bottom nav) di HP, sidebar di desktop.

| Rute | Halaman | Untuk | Isi utama |
| --- | --- | --- | --- |
| `/login` | Masuk | Semua | Username + password, tombol lihat password |
| `/` | Tugas Saya | Anggota | Tugas mendatang, tugas berikutnya ditonjolkan, tombol Tukar, banner bila masih pakai password awal |
| `/jadwal/:tahun/:bulan` | Jadwal | Anggota | Tabel/kartu bulanan dengan penanda perubahan, filter, tombol Tukar pada tugas sendiri, Ekspor |
| `/riwayat/:tahun/:bulan` | Riwayat | Anggota | Daftar perubahan terbaru di atas, filter "menyangkut saya", tombol Kembalikan |
| `/ketersediaan` | Ketersediaan | Anggota | Kalender kecil untuk menandai tanggal tidak bisa |
| `/profil` | Profil | Anggota | Nama tampilan, WA, keahlian (lihat saja), ganti password, keluar |
| `/admin/jadwal/:tahun/:bulan` | Susun Jadwal | Admin | Tabel yang bisa diedit, drag-drop, panel rekap, Generate bulan, Salin bulan lalu, Terbitkan, Hapus penanda |
| `/admin/anggota` | Anggota | Admin | Daftar akun, buat akun (username & password otomatis terisi), reset password, peran, keahlian, aktif/nonaktif |
| `/admin/pengaturan` | Pengaturan | Admin | Template rutin, batas tugas, tata tertib, log audit |

### Tampilan tabel bulanan

Meniru spreadsheet yang sudah dikenal tim:

- Judul "SHIFT SCHEDULE / JADWAL TUGAS KOMSOS" dan nama bulan.
- Header kolom pos berwarna: OBS hijau muda, Sosmed kuning muda, Perkap abu muda.
- Baris pemisah minggu berwarna berbeda per minggu (hijau, ungu muda, ungu, biru muda).
- Tanggal hari Minggu berwarna merah.
- Sel pos tidak diperlukan: latar merah muda/abu dengan "—". Sel kosong: "(?)" kuning.
- **Sel yang berubah setelah terbit: latar biru muda + ikon ⇄.** Keterangan warna ditampilkan di atas tabel.
- Tata tertib petugas di bawah tabel.

Di HP, tabel diganti kartu per event agar tidak perlu geser horizontal.

### Mode admin di tabel

- Klik sel = buka pemilih anggota (bottom sheet di HP, popover di desktop) dengan pencarian, kelompok "Punya keahlian di pos ini" di atas lalu "Lainnya" (tiap kelompok urut paling sedikit bertugas), dan ikon peringatan. Keahlian tidak membatasi pilihan.
- Drag-drop nama antar sel di desktop (pakai HTML5 drag & drop bawaan, tanpa library).
- Badge "Draft" atau "Terbit" di atas tabel. Perubahan pada bulan terbit memunculkan konfirmasi "Anggota akan diberi tahu".

### Dialog ekspor

- Tab **Teks WhatsApp**: pratinjau teks, tombol Salin, tombol Bagikan.
- Tab **Gambar/PDF**: pratinjau tabel, tombol Unduh PNG, Unduh PDF.

### Gaya visual

Tema **Matcha + Pink** (diputuskan 4 Des 2026; acuan: kanvas desain "Jadwal Komsos — Desain UI", layout A tema matcha). Token warna ada di `src/app.css`.

- Latar matcha sangat pucat `#F2F5EA`, kartu putih `#FFFFFF` bergaris tepi tipis `#DCE3CF`, tanpa ornamen.
- Header, sidebar, tombol utama: matcha tua `#36502A`. Aksen pink `#F4A7B9` (teks marun `#4A1726`): tanggal hari ini, menu aktif, hitung mundur. Cincin "tugasmu" pink tua `#C2375F`.
- Kartu "Tugas berikutnya": matcha muda `#A7C584`.
- Pos: OBS matcha, Sosmed pink, Perkap hojicha (krem coklat); latar sel sangat pucat. FULL TIM: matcha tua.
- Tiap anggota punya avatar inisial berwarna (tetap per orang).
- Font: Plus Jakarta Sans, di-host sendiri (latin ~27 KB, `font-display: swap`, teks langsung tampil dengan font sistem lalu berganti). Pengecualian sadar dari aturan "font sistem" demi tampilan; tidak menambah JS.
- Teks utama `#141C10`, sekunder `#3F4A36` (kontras AA di atas latar & putih).
- Ukuran tap minimal 44 px, teks dasar 16 px.
- Mode gelap mengikuti pengaturan HP (versi matcha gelap); warna penanda tetap terbedakan di mode gelap.
- Arti warna penanda (sama di semua mode): biru langit + ⇄ = berubah dari jadwal awal, oranye putus-putus "(?)" = belum terisi, abu bergaris = pos tidak diperlukan, dicoret/pudar = event dibatalkan. Penanda tidak hanya mengandalkan warna (selalu ada ikon/teks) agar tetap terbaca oleh pengguna buta warna.
- Ekspor PNG/PDF tetap meniru spreadsheet lama (hijau/kuning/abu) karena dibagikan ke luar app.

## Kebutuhan non-fungsional

Target utamanya: lancar di HP Android murah dengan RAM 2–3 GB dan sinyal 4G yang tidak stabil.

| ID | Kebutuhan | Target terukur |
| --- | --- | --- |
| NFR-1 | Ukuran JS awal (halaman Tugas Saya) | < 100 KB gzip, termasuk supabase-js |
| NFR-2 | Waktu tampil konten utama (LCP) | < 2,5 detik di profil "Slow 4G" Chrome DevTools |
| NFR-3 | Lighthouse mobile | Performance ≥ 90, Accessibility ≥ 90 |
| NFR-4 | Code splitting | Halaman admin, ekspor gambar/PDF, dan drag-drop dimuat lazy |
| NFR-5 | Data per halaman | Hanya event 1 bulan yang diminta; pilih kolom yang perlu saja di query |
| NFR-6 | PWA | Bisa di-install, ikon + nama "Jadwal Komsos", service worker cache aset dan data jadwal terakhir |
| NFR-7 | Offline | Jadwal dan Tugas Saya terakhir tetap terbaca, dengan label "Data terakhir: \<waktu>"; aksi tulis dinonaktifkan |
| NFR-8 | Bahasa & format | UI Bahasa Indonesia; tanggal "Sabtu, 5 Desember 2026"; jam 24 jam WIB |
| NFR-9 | Aksesibilitas | Kontras warna AA, semua aksi bisa dengan keyboard, label pada tombol ikon |
| NFR-10 | Browser | Chrome Android 90+, Safari iOS 15+, Chrome/Edge/Firefox desktop terbaru |
| NFR-11 | Biaya | Rp0/bulan: Supabase free tier + Cloudflare free tier |
| NFR-12 | Keandalan data | Backup manual: tombol admin "Unduh semua data (CSV)" per bulan |

Realtime cukup berlangganan perubahan tabel `assignments`, `events`, dan `notifications` untuk bulan yang sedang dibuka, lalu berhenti berlangganan saat pindah halaman, supaya hemat baterai dan kuota koneksi Supabase.

## Tech stack & deployment

Svelte 5 SPA statis di Cloudflare, data dan logika di Supabase, tanpa server sendiri.

| Lapisan | Pilihan | Catatan |
| --- | --- | --- |
| UI | Svelte 5 (runes) + Vite + TypeScript | SPA, `adapter-static` bila pakai SvelteKit |
| Routing | `svelte-spa-router` (hash) atau SvelteKit routing | Hash routing paling simpel untuk hosting statis |
| Styling | CSS biasa dengan variabel, atau Tailwind | Tanpa library komponen besar |
| Data | `@supabase/supabase-js` v2 | Auth (password), query, RPC, Realtime |
| Database | Supabase Postgres + RLS + RPC | Migrasi lewat Supabase CLI |
| Kelola akun | Supabase Edge Function `admin-users` (Deno) | Satu-satunya tempat `service_role` dipakai |
| Tanggal | `Intl.DateTimeFormat` dengan `timeZone: 'Asia/Jakarta'` | Tanpa moment.js |
| PWA | `vite-plugin-pwa` | Workbox, strategi stale-while-revalidate untuk data |
| Ekspor gambar/PDF | `html-to-image` + `jspdf`, dimuat lazy | Atau cetak ke PDF via `window.print()` dengan CSS print |
| Test | Vitest (unit) + pgTAP atau SQL test sederhana (RLS & RPC) | Fokus pada aturan bisnis |
| Hosting | Cloudflare Pages / Workers static assets | Auto-deploy dari GitHub |
| CI | GitHub Actions | Lint, test, cron keep-alive |

### Struktur folder

```text
jadwal-komsos/
├─ SPEC.md                  # dokumen ini
├─ README.md                # setup lokal + deploy
├─ supabase/
│  ├─ migrations/           # 0001_schema.sql, 0002_rls.sql, 0003_functions.sql, ...
│  └─ seed.sql
├─ src/
│  ├─ lib/
│  │  ├─ supabase.ts        # client tunggal
│  │  ├─ api/               # fungsi query & RPC per fitur
│  │  ├─ stores/            # state runes: session, month, notifications
│  │  ├─ format/            # tanggal WIB, teks WhatsApp
│  │  └─ components/        # ScheduleTable, EventCard, MemberPicker, SwapDialog, ...
│  ├─ routes/               # halaman anggota
│  ├─ routes/admin/         # halaman admin (lazy)
│  └─ main.ts
├─ tests/
└─ .github/workflows/
   ├─ ci.yml
   └─ keep-alive.yml
```

### Variabel lingkungan

- `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di Cloudflare (Settings → Variables) dan di `.env.local` untuk development.
- `service_role` key TIDAK pernah masuk frontend atau repo.

### Langkah deploy

1. Buat project Supabase (region Singapore, terdekat dari Indonesia), jalankan migrasi dengan `supabase db push`.
2. Di Supabase Auth: matikan "Allow new users to sign up", matikan "Confirm email", biarkan provider Email (password) aktif, isi Site URL dengan URL Cloudflare.
3. Deploy Edge Function: `supabase functions deploy admin-users`, lalu set secret `SERVICE_ROLE_KEY`.
4. Jalankan `scripts/create-users.ts` sekali dari laptop untuk membuat akun awal semua anggota, lalu jadikan akun koordinator sebagai admin lewat SQL.
5. Push repo ke GitHub.
6. Di Cloudflare: Create → import repo, build command `npm run build`, output `dist`, isi variabel lingkungan.
7. Untuk SPA dengan path routing, tambahkan fallback ke `index.html` (file `_redirects` berisi `/* /index.html 200` atau setting SPA di Workers). Tidak perlu bila memakai hash routing.
8. Domain: pakai `nama-app.pages.dev` dulu; domain sendiri (mis. `.my.id`) bisa ditambahkan nanti di Custom domains.

### Mencegah Supabase ter-pause

Project free tier di-pause bila tidak ada aktivitas sekitar 1 minggu. Tambahkan GitHub Actions terjadwal:

```yaml
# .github/workflows/keep-alive.yml
name: keep-alive
on:
  schedule:
    - cron: "0 1 */3 * *"   # tiap 3 hari, 08:00 WIB
  workflow_dispatch:
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - run: |
          curl -fsS "${{ secrets.SUPABASE_URL }}/rest/v1/positions?select=id&limit=1" \
            -H "apikey: ${{ secrets.SUPABASE_ANON_KEY }}"
```

Agar ping ini berhasil, tabel `positions` perlu policy baca untuk role `anon` (isinya tidak rahasia), atau buat function `ping()` yang bisa dipanggil `anon`.

## Tahapan pengerjaan & kriteria penerimaan

Kerjakan 6 milestone berurutan. Setiap milestone harus bisa di-deploy dan dipakai sebelum lanjut ke berikutnya.

1. **M1 — Fondasi**: setup Svelte + Vite + TS, Supabase project, migrasi skema + RLS + seed, login username/password, Edge Function `admin-users` + skrip buat akun, layout dasar + navigasi, deploy pertama ke Cloudflare. (FR-H1, NFR-1, NFR-11)
2. **M2 — Lihat jadwal**: halaman Jadwal (tabel + kartu), Tugas Saya, highlight nama sendiri, format tanggal WIB, ekspor teks WhatsApp. (FR-A1–A8, FR-G2–G4)
3. **M3 — Kelola jadwal admin**: form event, generate bulan dari template, alokasi petugas, pindahkan (menu + drag-drop), panel rekap, salin bulan lalu, draft/terbit dengan snapshot jadwal awal. (FR-C1–C5, FR-D1–D4, FR-F1–F5, FR-G1)
4. **M4 — Tukar langsung & penanda**: RPC tukar/serahkan/kembalikan, dialog Tukar, penanda biru + ⇄ dengan detail, halaman Riwayat, notifikasi in-app, hapus penanda. (FR-B1–B9, FR-E1–E7, FR-I1)
5. **M5 — Pelengkap**: ketersediaan, kelola akun di UI admin, ganti password, pengaturan, log audit, ekspor PNG/PDF, Realtime, keep-alive cron. (FR-A9, FR-G5, FR-H2–H4, FR-I3)
6. **M6 — Poles**: PWA + offline, pengingat H-1, optimasi ukuran bundle, audit Lighthouse, isi otomatis (opsional). (FR-C6, FR-I2, NFR-2–NFR-7)

### Kriteria penerimaan (uji manual sebelum dipakai tim)

- [ ] Akun `MasDenny` bisa login dengan password `MasDennyMasDennyMasDenny`, juga bila username diketik `masdenny` atau `Mas Denny`.
- [ ] Tidak ada cara mendaftar akun sendiri dari halaman login maupun API.
- [ ] Anggota tidak bisa melihat bulan yang masih draft, bahkan lewat query langsung ke API Supabase dengan key anon.
- [ ] Anggota tidak bisa mengubah `assignments` lewat API langsung; hanya lewat RPC.
- [ ] Jadwal Desember 2026 dari contoh bisa dimasukkan, dan ekspor teks WhatsApp-nya sama persis dengan contoh di FR-G2 (termasuk baris kosong antar minggu dan FULL TIM KOMSOS).
- [ ] Jumat 6 November 2026 tampil dengan OBS "Lucky & Kevin" dan dua pos lain bertanda tidak diperlukan.
- [ ] Kevin login, menukar tugas 5 Des (OBS) dengan tugas Dalton 12 Des (OBS): tabel langsung menampilkan Dalton di 5 Des dan Kevin di 12 Des, kedua sel biru + ⇄, Dalton menerima notifikasi, dan Riwayat mencatat Kevin sebagai pembuat perubahan.
- [ ] Kevin TIDAK bisa menukar tugas Cicil dengan tugas Jansen (keduanya bukan miliknya); admin bisa.
- [ ] Mengetuk nama bertanda menampilkan "Semula: Kevin · diubah oleh Kevin · \<waktu>".
- [ ] Kevin menekan Kembalikan: jadwal kembali seperti semula dan penanda hilang. Bila Dalton sudah menyerahkan tugas itu ke orang lain, Kembalikan gagal dengan pesan jelas.
- [ ] Tugas untuk event yang sudah dimulai tidak bisa ditukar oleh anggota.
- [ ] Generate bulan Januari 2027 menghasilkan event Jumat pertama 19:00, setiap Sabtu 18:00 dan Minggu 08:00, tanpa duplikat bila dijalankan dua kali.
- [ ] Halaman Tugas Saya terbuka < 2,5 detik di profil Slow 4G dan tetap terbaca saat mode pesawat.
- [ ] Di layar 360 px tidak ada scroll horizontal.

## Pertanyaan terbuka

Jawaban di bawah ini mengubah sebagian spec. Default yang dipakai spec ditulis di kolom terakhir.

| Pertanyaan | Kenapa penting | Default di spec |
| --- | --- | --- |
| Perlukah jadwal terbit bisa dilihat tanpa login (link publik untuk umat/romo)? | Mengubah RLS dan menambah halaman publik | Tidak, wajib login |
| Saat FULL TIM, perlukah pembagian pos tetap dicatat? | Menentukan apakah event FULL TIM punya slot | Tidak, semua anggota dianggap bertugas |
| Bagaimana sanksi (tata tertib no. 3) dicatat? | Bisa jadi fitur poin/catatan pelanggaran | Belum ada fitur, cukup riwayat & log audit |
| Berapa admin, dan apakah koordinator tiap pos perlu hak admin terbatas? | Bisa butuh peran ketiga | 2 peran: admin dan anggota |
| Apakah ada lebih dari satu gereja/lokasi (stasi)? | Menambah filter lokasi | Satu lokasi, kolom lokasi opsional |
| Bagaimana bila dua anggota punya nama tampilan sama? | Username harus unik | Admin menambah pembeda, mis. `AnggaJr` vs `MasAngga` |
| Wajibkah anggota ganti password awal? | Password awal mudah ditebak dari nama | Tidak wajib; hanya banner pengingat |
| Butuh notifikasi WhatsApp otomatis? | API WhatsApp resmi berbayar | Tidak; hanya tombol `wa.me` dan notifikasi in-app |
