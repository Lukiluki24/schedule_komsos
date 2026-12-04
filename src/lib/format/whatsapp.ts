// Ekspor teks WhatsApp (SPEC FR-G2, FR-G3). Format harus sama persis dengan yang dipakai tim.
import { BULAN, formatJam, formatTanggal, wib } from './date';
import { groupByWeek } from './weeks';
import { cellFor, sortEvents, sortPositions } from '../schedule/model';
import type { Position, ScheduleEvent } from '../schedule/types';

export interface WhatsAppInput {
  year: number;
  month: number;
  events: ScheduleEvent[];
  positions: Position[];
  nameOf: (profileId: string) => string;
}

const UNKNOWN = '(?)';

function lineContent(event: ScheduleEvent, positions: Position[], nameOf: (id: string) => string): string {
  if (event.is_full_team) return 'FULL TIM KOMSOS';
  const parts: string[] = [];
  for (const pos of positions) {
    const cell = cellFor(event, pos.id);
    if (cell.kind === 'empty') {
      parts.push(UNKNOWN);
    } else if (cell.kind === 'filled') {
      parts.push(...cell.people.map((p) => nameOf(p.profileId)));
      for (let i = 0; i < cell.missing; i++) parts.push(UNKNOWN);
    }
  }
  // Belum ada satu nama pun: cukup satu "(?)" (contoh: "Tanggal 1 Januari 2027: (?)").
  if (parts.every((p) => p === UNKNOWN)) return UNKNOWN;
  return parts.join(', ');
}

export function buildWhatsAppText({ year, month, events, positions, nameOf }: WhatsAppInput): string {
  const posSorted = sortPositions(positions);
  const visible = sortEvents(events.filter((e) => !e.is_cancelled));

  // Tanggal yang punya lebih dari satu event diberi jam.
  const perDay = new Map<number, number>();
  for (const e of visible) {
    const d = wib(e.starts_at).dayNumber;
    perDay.set(d, (perDay.get(d) ?? 0) + 1);
  }

  const blocks = groupByWeek(visible).map((group) =>
    group.items
      .map((e) => {
        const multi = (perDay.get(wib(e.starts_at).dayNumber) ?? 0) > 1;
        const label = `Tanggal ${formatTanggal(e.starts_at)}${multi ? ` (${formatJam(e.starts_at)})` : ''}`;
        return `${label}: ${lineContent(e, posSorted, nameOf)}`;
      })
      .join('\n'),
  );

  const title = `---JADWAL ${BULAN[month - 1].toUpperCase()} ${year}---`;
  return [title, ...blocks].join('\n\n');
}
