import { describe, expect, it } from 'vitest';
import {
  formatJam, formatTanggal, formatTanggalLengkap, shiftMonth, startOfTodayWib, wib, wibToUtc,
} from '../src/lib/format/date';

describe('tanggal WIB', () => {
  it('format lengkap sesuai NFR-8', () => {
    const iso = wibToUtc(2026, 12, 5, 18, 0).toISOString();
    expect(iso).toBe('2026-12-05T11:00:00.000Z');
    expect(formatTanggalLengkap(iso)).toBe('Sabtu, 5 Desember 2026');
    expect(formatJam(iso)).toBe('18:00');
  });

  it('jam UTC dini hari tetap jatuh di tanggal WIB yang benar', () => {
    // 31 Des 2026 20:00 UTC = 1 Jan 2027 03:00 WIB
    expect(formatTanggal('2026-12-31T20:00:00Z')).toBe('1 Januari 2027');
    expect(wib('2026-12-31T20:00:00Z').weekday).toBe(5); // Jumat
  });

  it('awal hari ini WIB', () => {
    expect(startOfTodayWib(new Date('2026-12-04T20:00:00Z'))).toBe('2026-12-04T17:00:00.000Z');
  });

  it('geser bulan melewati tahun', () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
  });
});

import { currentWeekDays, dayDiff, formatRange, greeting, relativeDay } from '../src/lib/format/date';

describe('helper tanggal tambahan', () => {
  const now = new Date('2026-12-04T13:00:00Z'); // Jumat 4 Des 20:00 WIB
  it('relatif hari', () => {
    expect(relativeDay('2026-12-04T12:00:00Z', now)).toBe('Hari ini');
    expect(relativeDay('2026-12-05T11:00:00Z', now)).toBe('Besok');
    expect(relativeDay('2026-12-12T11:00:00Z', now)).toBe('Sab, 12 Des');
    expect(dayDiff('2026-12-12T11:00:00Z', now)).toBe(8);
  });
  it('rentang tanggal', () => {
    expect(formatRange('2026-12-04T12:00:00Z', '2026-12-06T01:00:00Z')).toBe('4–6 Des');
    expect(formatRange('2026-12-31T11:00:00Z', '2027-01-01T01:00:00Z')).toBe('31 Des – 1 Jan');
    expect(formatRange('2026-12-13T01:00:00Z', '2026-12-13T01:00:00Z')).toBe('13 Des');
  });
  it('sapaan & minggu ini', () => {
    expect(greeting(now)).toBe('Selamat malam');
    const week = currentWeekDays(now);
    expect(formatRange(week[0], week[6])).toBe('30 Nov – 6 Des');
  });
});
