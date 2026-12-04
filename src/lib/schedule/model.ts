import type { Assignment, Position, ScheduleEvent } from './types';

export interface Person {
  assignmentId: string;
  profileId: string;
  /** berubah dari jadwal saat terbit dan penandanya tidak dihapus admin */
  changed: boolean;
  originalProfileId: string | null;
}

export type Cell =
  | { kind: 'full_team' }
  | { kind: 'not_needed' }
  | { kind: 'empty'; required: number }
  | { kind: 'filled'; people: Person[]; missing: number };

const byCreated = (a: Assignment, b: Assignment) => a.created_at.localeCompare(b.created_at);

export function hasMarker(a: Assignment): boolean {
  return a.is_changed && !a.marker_cleared;
}

/** Isi satu sel pos untuk satu event. */
export function cellFor(event: ScheduleEvent, positionId: number): Cell {
  if (event.is_full_team) return { kind: 'full_team' };
  const slot = event.event_slots.find((s) => s.position_id === positionId);
  if (!slot || slot.required_count === 0) return { kind: 'not_needed' };
  if (slot.assignments.length === 0) return { kind: 'empty', required: slot.required_count };
  const people = [...slot.assignments].sort(byCreated).map((a) => ({
    assignmentId: a.id,
    profileId: a.profile_id,
    changed: hasMarker(a),
    originalProfileId: a.original_profile_id,
  }));
  return { kind: 'filled', people, missing: Math.max(0, slot.required_count - people.length) };
}

export function cellsFor(event: ScheduleEvent, positions: Position[]): Cell[] {
  return positions.map((p) => cellFor(event, p.id));
}

export function involves(event: ScheduleEvent, profileId: string): boolean {
  if (event.is_full_team) return true;
  return event.event_slots.some((s) => s.assignments.some((a) => a.profile_id === profileId));
}

export function hasUnfilled(event: ScheduleEvent): boolean {
  if (event.is_full_team || event.is_cancelled) return false;
  return event.event_slots.some((s) => s.required_count > s.assignments.length);
}

export function hasChanges(event: ScheduleEvent): boolean {
  return event.event_slots.some((s) => s.assignments.some(hasMarker));
}

export type Filter = 'all' | 'mine' | 'unfilled' | 'changed';

export function applyFilter(events: ScheduleEvent[], filter: Filter, myId: string): ScheduleEvent[] {
  switch (filter) {
    case 'mine':
      return events.filter((e) => involves(e, myId));
    case 'unfilled':
      return events.filter(hasUnfilled);
    case 'changed':
      return events.filter(hasChanges);
    default:
      return events;
  }
}

export function sortPositions(positions: Position[]): Position[] {
  return [...positions].sort((a, b) => a.sort_order - b.sort_order);
}

export function sortEvents<T extends { starts_at: string }>(events: T[]): T[] {
  return [...events].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

export interface MonthStats {
  events: number;
  unfilled: number;
  changed: number;
  mine: number;
}

/** Angka untuk kartu statistik di atas tabel. */
export function monthStats(events: ScheduleEvent[], myId: string): MonthStats {
  let unfilled = 0;
  let changed = 0;
  let mine = 0;
  for (const e of events) {
    if (e.is_cancelled) continue;
    if (involves(e, myId)) mine++;
    for (const s of e.event_slots) {
      if (!e.is_full_team) unfilled += Math.max(0, s.required_count - s.assignments.length);
      changed += s.assignments.filter(hasMarker).length;
    }
  }
  return { events: events.filter((e) => !e.is_cancelled).length, unfilled, changed, mine };
}
