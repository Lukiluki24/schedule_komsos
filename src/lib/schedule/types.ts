export type MonthStatus = 'draft' | 'published';
export type EventKind = 'misa_rutin' | 'misa_hari_raya' | 'acara';

export interface Position {
  id: number;
  code: string;
  name: string;
  short_name: string;
  color: string;
  sort_order: number;
}

export interface Member {
  id: string;
  username: string;
  display_name: string;
  is_active: boolean;
}

export interface Assignment {
  id: string;
  profile_id: string;
  original_profile_id: string | null;
  is_changed: boolean;
  marker_cleared: boolean;
  created_at: string;
}

export interface Slot {
  id: string;
  position_id: number;
  required_count: number;
  assignments: Assignment[];
}

export interface ScheduleEvent {
  id: string;
  title: string;
  kind: EventKind;
  starts_at: string;
  location: string | null;
  is_full_team: boolean;
  is_cancelled: boolean;
  notes: string | null;
  event_slots: Slot[];
}

export interface ScheduleMonth {
  id: number;
  year: number;
  month: number;
  status: MonthStatus;
  published_at: string | null;
  events: ScheduleEvent[];
}
