import { describe, expect, it } from 'vitest';
import { groupByWeek } from '../src/lib/format/weeks';
import { formatTanggal } from '../src/lib/format/date';
import { SAMPLE_MONTHS } from '../scripts/sample-data';
import { toEvent } from './helpers';

const days = (month: number) =>
  groupByWeek(SAMPLE_MONTHS.find((m) => m.month === month)!.events.map((e) => toEvent(e))).map((g) => ({
    label: g.label,
    days: g.items.map((e) => formatTanggal(e.starts_at).split(' ')[0]),
  }));

describe('kelompok minggu (Senin–Minggu)', () => {
  it('November 2026: Minggu Kedua = 14–15 Nov (sesuai SPEC)', () => {
    const w = days(11);
    expect(w[0]).toEqual({ label: 'Minggu Pertama', days: ['6', '7', '8'] });
    expect(w[1]).toEqual({ label: 'Minggu Kedua', days: ['14', '15'] });
    expect(w).toHaveLength(4);
  });

  it('Desember 2026: hari raya Kamis ikut minggunya, 1 Jan di Minggu Kelima', () => {
    expect(days(12)).toEqual([
      { label: 'Minggu Pertama', days: ['4', '5', '6'] },
      { label: 'Minggu Kedua', days: ['12', '13'] },
      { label: 'Minggu Ketiga', days: ['19', '20'] },
      { label: 'Minggu Keempat', days: ['24', '25', '26', '27'] },
      { label: 'Minggu Kelima', days: ['31', '1'] },
    ]);
  });
});

import { monthStats } from '../src/lib/schedule/model';

describe('statistik bulan', () => {
  it('menghitung event, pos kosong, tugas saya', () => {
    const events = SAMPLE_MONTHS.find((m) => m.month === 12)!.events.map((e) => toEvent(e));
    const s = monthStats(events, 'Kevin');
    expect(s.events).toBe(13);
    expect(s.unfilled).toBe(3); // 1 Jan: OBS, Sosmed, Perkap kosong
    expect(s.changed).toBe(0);
    expect(s.mine).toBe(6); // 4, 5, 19 Des + 3 FULL TIM
  });
});
