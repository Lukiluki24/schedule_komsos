import { describe, expect, it } from 'vitest';
import { buildWhatsAppText } from '../src/lib/format/whatsapp';
import { SAMPLE_MONTHS, type SampleEvent } from '../scripts/sample-data';
import { POSITIONS, nameOf, toEvent } from './helpers';

const dec = SAMPLE_MONTHS.find((m) => m.month === 12)!.events;
const pick = (...days: number[]) => dec.filter((e) => e.date[1] === 12 && days.includes(e.date[2]));
const build = (events: SampleEvent[]) =>
  buildWhatsAppText({ year: 2026, month: 12, events: events.map((e) => toEvent(e)), positions: POSITIONS, nameOf });

describe('ekspor teks WhatsApp (FR-G2, FR-G3)', () => {
  it('potongan contoh SPEC Desember 2026 sama persis (24 Des & 1 Jan beda minggu)', () => {
    const events = [...pick(4, 5, 6, 12, 13), dec.find((e) => e.date[2] === 24)!, dec.find((e) => e.date[1] === 1)!];
    expect(build(events)).toBe(
      [
        '---JADWAL DESEMBER 2026---',
        '',
        'Tanggal 4 Desember 2026: Lucky, Kevin',
        'Tanggal 5 Desember 2026: Kevin, Cicil, Mas Angga',
        'Tanggal 6 Desember 2026: Angga Jr, Frishy, Mas Denny',
        '',
        'Tanggal 12 Desember 2026: Dalton, Jansen, Mas Denny',
        'Tanggal 13 Desember 2026: Lucky, Elsa, Mas Angga',
        '',
        'Tanggal 24 Desember 2026: FULL TIM KOMSOS',
        '',
        'Tanggal 1 Januari 2027: (?)',
      ].join('\n'),
    );
  });

  it('jadwal Desember lengkap', () => {
    expect(build(dec)).toBe(
      [
        '---JADWAL DESEMBER 2026---',
        '',
        'Tanggal 4 Desember 2026: Lucky, Kevin',
        'Tanggal 5 Desember 2026: Kevin, Cicil, Mas Angga',
        'Tanggal 6 Desember 2026: Angga Jr, Frishy, Mas Denny',
        '',
        'Tanggal 12 Desember 2026: Dalton, Jansen, Mas Denny',
        'Tanggal 13 Desember 2026: Lucky, Elsa, Mas Angga',
        '',
        'Tanggal 19 Desember 2026: Kevin, Yaya, Mas Denny',
        'Tanggal 20 Desember 2026: Dalton, Ka Tiara, Mas Angga',
        '',
        'Tanggal 24 Desember 2026: FULL TIM KOMSOS',
        'Tanggal 25 Desember 2026: FULL TIM KOMSOS',
        'Tanggal 26 Desember 2026: Angga Jr, Cicil, Mas Denny',
        'Tanggal 27 Desember 2026: Lucky, Jansen, Mas Angga',
        '',
        'Tanggal 31 Desember 2026: FULL TIM KOMSOS',
        'Tanggal 1 Januari 2027: (?)',
      ].join('\n'),
    );
  });

  it('dua event di tanggal yang sama diberi jam', () => {
    const malam: SampleEvent = { date: [2026, 12, 24], time: '18:00', title: 'Misa Malam Natal I', kind: 'misa_hari_raya', fullTeam: true };
    const malam2: SampleEvent = { ...malam, time: '21:00', title: 'Misa Malam Natal II' };
    const text = build([malam2, malam]);
    expect(text).toContain('Tanggal 24 Desember 2026 (18:00): FULL TIM KOMSOS\nTanggal 24 Desember 2026 (21:00): FULL TIM KOMSOS');
  });

  it('pos sebagian kosong ditulis (?) di posisinya; event batal tidak ditulis', () => {
    const partial: SampleEvent = {
      date: [2026, 12, 5], time: '18:00', title: 'Misa', kind: 'misa_rutin',
      people: { obs: ['Kevin'], perkap: ['Mas Angga'] },
    };
    const batal = toEvent({ ...partial, date: [2026, 12, 6] }, { is_cancelled: true });
    const text = buildWhatsAppText({
      year: 2026, month: 12, events: [toEvent(partial), batal], positions: POSITIONS, nameOf,
    });
    expect(text).toBe('---JADWAL DESEMBER 2026---\n\nTanggal 5 Desember 2026: Kevin, (?), Mas Angga');
  });
});
