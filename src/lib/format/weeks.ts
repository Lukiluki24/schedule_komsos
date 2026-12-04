// Kelompok minggu (SPEC: Aturan kelompok minggu): Senin–Minggu menurut tanggal WIB,
// diberi nomor urut mulai dari minggu pertama yang punya event di jadwal bulan itu.
import { wib } from './date';

const ORDINAL = ['Pertama', 'Kedua', 'Ketiga', 'Keempat', 'Kelima', 'Keenam', 'Ketujuh', 'Kedelapan'];

export function weekLabel(index: number): string {
  return `Minggu ${ORDINAL[index] ?? `ke-${index + 1}`}`;
}

/** Nomor hari Senin dari minggu yang memuat tanggal ini. */
function mondayOf(iso: string): number {
  const p = wib(iso);
  return p.dayNumber - ((p.weekday + 6) % 7);
}

export interface WeekGroup<T> {
  index: number;
  label: string;
  items: T[];
}

/** events harus sudah terurut menurut starts_at. */
export function groupByWeek<T extends { starts_at: string }>(events: T[]): WeekGroup<T>[] {
  const groups: WeekGroup<T>[] = [];
  let current: number | null = null;
  for (const e of events) {
    const monday = mondayOf(e.starts_at);
    if (monday !== current) {
      current = monday;
      groups.push({ index: groups.length, label: weekLabel(groups.length), items: [] });
    }
    groups[groups.length - 1].items.push(e);
  }
  return groups;
}
