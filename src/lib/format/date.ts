// Tanggal & jam WIB. Asia/Jakarta = UTC+7 tanpa DST, jadi cukup geser 7 jam
// lalu baca komponen UTC — lebih cepat dan konsisten daripada Intl di HP lama.

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;
export const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
] as const;
export const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'] as const;

export interface WibParts {
  year: number;
  month: number; // 1–12
  day: number;
  weekday: number; // 0 = Minggu … 6 = Sabtu
  hour: number;
  minute: number;
  /** jumlah hari sejak 1970-01-01 (WIB) — untuk membandingkan tanggal */
  dayNumber: number;
}

export function wib(iso: string | Date): WibParts {
  const t = (typeof iso === 'string' ? Date.parse(iso) : iso.getTime()) + WIB_OFFSET_MS;
  const d = new Date(t);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    dayNumber: Math.floor(t / DAY_MS),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "18:00" */
export function formatJam(iso: string): string {
  const p = wib(iso);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/** "5 Desember 2026" */
export function formatTanggal(iso: string): string {
  const p = wib(iso);
  return `${p.day} ${BULAN[p.month - 1]} ${p.year}`;
}

/** "Sabtu, 5 Desember 2026" */
export function formatTanggalLengkap(iso: string): string {
  return `${HARI[wib(iso).weekday]}, ${formatTanggal(iso)}`;
}

/** "Sab, 5 Des" */
export function formatTanggalPendek(iso: string): string {
  const p = wib(iso);
  return `${HARI[p.weekday].slice(0, 3)}, ${p.day} ${BULAN_PENDEK[p.month - 1]}`;
}

/** "Desember 2026" */
export function formatBulan(year: number, month: number): string {
  return `${BULAN[month - 1]} ${year}`;
}

/** Instan UTC dari jam dinding WIB. month 1–12. */
export function wibToUtc(year: number, month: number, day: number, hour = 0, minute = 0): Date {
  return new Date(Date.UTC(year, month - 1, day, hour, minute) - WIB_OFFSET_MS);
}

/** Awal hari ini (00:00 WIB) sebagai ISO UTC. */
export function startOfTodayWib(now = new Date()): string {
  const p = wib(now);
  return wibToUtc(p.year, p.month, p.day).toISOString();
}

export function isSunday(iso: string): boolean {
  return wib(iso).weekday === 0;
}

/** Bulan berikut/sebelum: shiftMonth(2026, 12, 1) -> { year: 2027, month: 1 } */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const i = year * 12 + (month - 1) + delta;
  return { year: Math.floor(i / 12), month: (i % 12) + 1 };
}

export function currentYearMonth(now = new Date()): { year: number; month: number } {
  const p = wib(now);
  return { year: p.year, month: p.month };
}
