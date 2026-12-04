// Ubah data contoh (nama tampilan) menjadi struktur ScheduleEvent seperti hasil query.
import { wibToUtc } from '../src/lib/format/date';
import type { Position, ScheduleEvent } from '../src/lib/schedule/types';
import type { SampleEvent } from '../scripts/sample-data';

export const POSITIONS: Position[] = [
  { id: 1, code: 'obs', name: 'Broadcast (OBS)', short_name: 'OBS', color: '#b7e1cd', sort_order: 1 },
  { id: 2, code: 'sosmed', name: 'Live Report (Sosmed)', short_name: 'Sosmed', color: '#fff2cc', sort_order: 2 },
  { id: 3, code: 'perkap', name: 'Equipment (Perkap)', short_name: 'Perkap', color: '#d9d9d9', sort_order: 3 },
];

// Di test, profile_id = nama tampilan agar mudah dibaca.
export const nameOf = (id: string) => id;

let seq = 0;
export function toEvent(s: SampleEvent, extra: Partial<ScheduleEvent> = {}): ScheduleEvent {
  const [y, m, d] = s.date;
  const [hh, mm] = s.time.split(':').map(Number);
  const id = `e${++seq}`;
  const slots = s.slots ?? { obs: 1, sosmed: 1, perkap: 1 };
  return {
    id,
    title: s.title,
    kind: s.kind,
    starts_at: wibToUtc(y, m, d, hh, mm).toISOString(),
    location: null,
    is_full_team: Boolean(s.fullTeam),
    is_cancelled: false,
    notes: null,
    event_slots: s.fullTeam
      ? []
      : POSITIONS.map((p) => {
          const code = p.code as 'obs' | 'sosmed' | 'perkap';
          return {
            id: `${id}-${code}`,
            position_id: p.id,
            required_count: slots[code],
            assignments: (s.people?.[code] ?? []).map((name, i) => ({
              id: `${id}-${code}-${i}`,
              profile_id: name,
              original_profile_id: name,
              is_changed: false,
              marker_cleared: false,
              created_at: `2026-01-01T00:00:0${i}Z`,
            })),
          };
        }),
    ...extra,
  };
}
