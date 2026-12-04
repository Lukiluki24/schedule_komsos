import { describe, expect, it } from 'vitest';
import { match } from '../src/lib/match';

describe('router', () => {
  it('mencocokkan parameter', () => {
    expect(match('/jadwal/:tahun/:bulan', '/jadwal/2026/12')).toEqual({ tahun: '2026', bulan: '12' });
    expect(match('/', '/')).toEqual({});
  });
  it('menolak path yang tidak cocok', () => {
    expect(match('/jadwal/:tahun/:bulan', '/jadwal/2026')).toBeNull();
    expect(match('/profil', '/riwayat')).toBeNull();
  });
});
