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
