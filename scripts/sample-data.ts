// Data contoh November–Desember 2026, disusun dari contoh di SPEC.md.
// Tanggal yang tidak ada di spec diisi rotasi rekaan. Dipakai oleh scripts/seed-sample.ts dan tests.

export interface SampleEvent {
  /** jam dinding WIB */
  date: [year: number, month: number, day: number];
  time: string;
  title: string;
  kind: 'misa_rutin' | 'misa_hari_raya' | 'acara';
  fullTeam?: boolean;
  /** jumlah orang per pos (0 = tidak diperlukan) */
  slots?: { obs: number; sosmed: number; perkap: number };
  /** nama tampilan per pos, urut sesuai pengisian */
  people?: { obs?: string[]; sosmed?: string[]; perkap?: string[] };
}

export interface SampleMonth {
  year: number;
  month: number;
  events: SampleEvent[];
}

const SAT = (d: number, m: number, y: number, obs: string, sosmed: string, perkap: string): SampleEvent => ({
  date: [y, m, d], time: '18:00', title: 'Misa Sabtu Sore', kind: 'misa_rutin',
  people: { obs: [obs], sosmed: [sosmed], perkap: [perkap] },
});
const SUN = (d: number, m: number, y: number, obs: string, sosmed: string, perkap: string): SampleEvent => ({
  date: [y, m, d], time: '08:00', title: 'Misa Minggu Pagi', kind: 'misa_rutin',
  people: { obs: [obs], sosmed: [sosmed], perkap: [perkap] },
});
const FIRST_FRIDAY = (d: number, m: number, y: number, obs: string[]): SampleEvent => ({
  date: [y, m, d], time: '19:00', title: 'Misa Jumat Pertama', kind: 'misa_rutin',
  slots: { obs: 2, sosmed: 0, perkap: 0 }, people: { obs },
});
const FULL = (d: number, m: number, y: number, time: string, title: string): SampleEvent => ({
  date: [y, m, d], time, title, kind: 'misa_hari_raya', fullTeam: true,
});

export const SAMPLE_MONTHS: SampleMonth[] = [
  {
    year: 2026,
    month: 11,
    // Minggu 1 Nov ikut jadwal Oktober (akhir pekan Sab 31 Okt).
    events: [
      FIRST_FRIDAY(6, 11, 2026, ['Lucky', 'Kevin']),
      SAT(7, 11, 2026, 'Dalton', 'Cicil', 'Mas Denny'),
      SUN(8, 11, 2026, 'Angga Jr', 'Elsa', 'Mas Angga'),
      SAT(14, 11, 2026, 'Kevin', 'Jansen', 'Mas Denny'),
      SUN(15, 11, 2026, 'Lucky', 'Frishy', 'Mas Angga'),
      SAT(21, 11, 2026, 'Dalton', 'Yaya', 'Mas Denny'),
      SUN(22, 11, 2026, 'Angga Jr', 'Ka Tiara', 'Mas Angga'),
      SAT(28, 11, 2026, 'Kevin', 'Cicil', 'Mas Denny'),
      SUN(29, 11, 2026, 'Lucky', 'Elsa', 'Mas Angga'),
    ],
  },
  {
    year: 2026,
    month: 12,
    events: [
      FIRST_FRIDAY(4, 12, 2026, ['Lucky', 'Kevin']),
      SAT(5, 12, 2026, 'Kevin', 'Cicil', 'Mas Angga'),
      SUN(6, 12, 2026, 'Angga Jr', 'Frishy', 'Mas Denny'),
      SAT(12, 12, 2026, 'Dalton', 'Jansen', 'Mas Denny'),
      SUN(13, 12, 2026, 'Lucky', 'Elsa', 'Mas Angga'),
      SAT(19, 12, 2026, 'Kevin', 'Yaya', 'Mas Denny'),
      SUN(20, 12, 2026, 'Dalton', 'Ka Tiara', 'Mas Angga'),
      FULL(24, 12, 2026, '18:00', 'Misa Malam Natal'),
      FULL(25, 12, 2026, '08:00', 'Misa Hari Raya Natal'),
      SAT(26, 12, 2026, 'Angga Jr', 'Cicil', 'Mas Denny'),
      SUN(27, 12, 2026, 'Lucky', 'Jansen', 'Mas Angga'),
      FULL(31, 12, 2026, '18:00', 'Misa Malam Tahun Baru'),
      {
        date: [2027, 1, 1], time: '08:00', title: 'Misa Tahun Baru', kind: 'misa_hari_raya',
        slots: { obs: 1, sosmed: 1, perkap: 1 },
      },
    ],
  },
];
