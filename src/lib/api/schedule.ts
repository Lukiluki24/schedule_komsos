import { supabase } from '../supabase';
import type { Member, Position, ScheduleMonth } from '../schedule/types';
import { startOfTodayWib } from '../format/date';
import { sortEvents } from '../schedule/model';

const MONTH_SELECT = `
  id, year, month, status, published_at,
  events (
    id, title, kind, starts_at, location, is_full_team, is_cancelled, notes,
    event_slots (
      id, position_id, required_count,
      assignments ( id, profile_id, original_profile_id, is_changed, marker_cleared, created_at )
    )
  )`;

/** Satu bulan jadwal lengkap dalam satu request. null = bulan belum ada / belum terbit (anggota). */
export async function fetchMonth(year: number, month: number): Promise<ScheduleMonth | null> {
  const { data, error } = await supabase
    .from('schedule_months')
    .select(MONTH_SELECT)
    .eq('year', year)
    .eq('month', month)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const m = data as unknown as ScheduleMonth;
  return { ...m, events: sortEvents(m.events) };
}

export interface Reference {
  positions: Position[];
  members: Member[];
  rulesText: string;
  teamName: string;
}

export async function fetchReference(): Promise<Reference> {
  const [pos, mem, set] = await Promise.all([
    supabase.from('positions').select('id, code, name, short_name, color, sort_order').order('sort_order'),
    supabase.from('profiles').select('id, username, display_name, is_active').order('display_name'),
    supabase.from('settings').select('team_name, rules_text').maybeSingle(),
  ]);
  if (pos.error) throw pos.error;
  if (mem.error) throw mem.error;
  return {
    positions: pos.data as Position[],
    members: mem.data as Member[],
    rulesText: set.data?.rules_text ?? '',
    teamName: set.data?.team_name ?? 'Komsos',
  };
}

export interface MyDuty {
  key: string;
  eventId: string;
  title: string;
  startsAt: string;
  isCancelled: boolean;
  /** null untuk FULL TIM */
  positionId: number | null;
  fullTeam: boolean;
  year: number;
  month: number;
}

type DutyRow = {
  id: string;
  event_slots: { position_id: number };
  events: {
    id: string; title: string; starts_at: string; is_cancelled: boolean;
    schedule_months: { year: number; month: number; status: string };
  };
};

type FullTeamRow = {
  id: string; title: string; starts_at: string; is_cancelled: boolean;
  schedule_months: { year: number; month: number; status: string };
};

/** Tugas mendatang (mulai hari ini WIB) di bulan yang sudah terbit, termasuk event FULL TIM. */
export async function fetchMyDuties(profileId: string): Promise<MyDuty[]> {
  const from = startOfTodayWib();
  const [mine, full] = await Promise.all([
    supabase
      .from('assignments')
      .select(
        'id, event_slots!inner(position_id), events!inner(id, title, starts_at, is_cancelled, schedule_months!inner(year, month, status))',
      )
      .eq('profile_id', profileId)
      .gte('events.starts_at', from)
      .eq('events.schedule_months.status', 'published'),
    supabase
      .from('events')
      .select('id, title, starts_at, is_cancelled, schedule_months!inner(year, month, status)')
      .eq('is_full_team', true)
      .gte('starts_at', from)
      .eq('schedule_months.status', 'published'),
  ]);
  if (mine.error) throw mine.error;
  if (full.error) throw full.error;

  const duties: MyDuty[] = [
    ...(mine.data as unknown as DutyRow[]).map((r) => ({
      key: r.id,
      eventId: r.events.id,
      title: r.events.title,
      startsAt: r.events.starts_at,
      isCancelled: r.events.is_cancelled,
      positionId: r.event_slots.position_id,
      fullTeam: false,
      year: r.events.schedule_months.year,
      month: r.events.schedule_months.month,
    })),
    ...(full.data as unknown as FullTeamRow[]).map((e) => ({
      key: `full-${e.id}`,
      eventId: e.id,
      title: e.title,
      startsAt: e.starts_at,
      isCancelled: e.is_cancelled,
      positionId: null,
      fullTeam: true,
      year: e.schedule_months.year,
      month: e.schedule_months.month,
    })),
  ];
  return duties.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export interface EventPerson {
  profileId: string;
  positionId: number;
}

/** Semua petugas satu event (untuk "Bertugas bersama …"). */
export async function fetchEventPeople(eventId: string): Promise<EventPerson[]> {
  const { data, error } = await supabase
    .from('assignments')
    .select('profile_id, event_slots!inner(position_id)')
    .eq('event_id', eventId);
  if (error) throw error;
  return (data as unknown as { profile_id: string; event_slots: { position_id: number } }[]).map((r) => ({
    profileId: r.profile_id,
    positionId: r.event_slots.position_id,
  }));
}
