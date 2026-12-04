// Isi jadwal contoh November–Desember 2026 (status terbit) untuk mencoba M2.
//   npm run seed-sample           -> buat (bulan yang sudah ada dilewati)
//   npm run seed-sample -- --hapus -> hapus kedua bulan contoh beserta event-nya
// Butuh .env.local berisi VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from '@supabase/supabase-js';
import { wibToUtc } from '../src/lib/format/date.ts';
import { SAMPLE_MONTHS } from './sample-data.ts';

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Isi VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local dulu.');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function must<T>(p: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return data;
}

if (process.argv.includes('--hapus')) {
  for (const m of SAMPLE_MONTHS) {
    await must(db.from('schedule_months').delete().eq('year', m.year).eq('month', m.month).select('id'));
    console.log(`- ${m.month}/${m.year} dihapus`);
  }
  process.exit(0);
}

const positions = await must(db.from('positions').select('id, code'));
const posId = new Map(positions.map((p) => [p.code as string, p.id as number]));
const profiles = await must(db.from('profiles').select('id, display_name, role'));
const profileId = new Map(profiles.map((p) => [p.display_name as string, p.id as string]));
const adminId = profiles.find((p) => p.role === 'admin')?.id ?? null;

function idOf(name: string): string {
  const id = profileId.get(name);
  if (!id) throw new Error(`Anggota "${name}" tidak ditemukan. Jalankan npm run create-users dulu.`);
  return id;
}

for (const m of SAMPLE_MONTHS) {
  const existing = await must(db.from('schedule_months').select('id').eq('year', m.year).eq('month', m.month));
  if (existing.length) {
    console.log(`= ${m.month}/${m.year} sudah ada, dilewati (pakai --hapus untuk mengulang)`);
    continue;
  }
  const [month] = await must(
    db.from('schedule_months')
      .insert({ year: m.year, month: m.month, status: 'published', published_at: new Date().toISOString(), notes: 'Data contoh' })
      .select('id'),
  );

  for (const e of m.events) {
    const [y, mo, d] = e.date;
    const [hh, mm] = e.time.split(':').map(Number);
    const [event] = await must(
      db.from('events')
        .insert({
          month_id: month.id,
          title: e.title,
          kind: e.kind,
          starts_at: wibToUtc(y, mo, d, hh, mm).toISOString(),
          is_full_team: Boolean(e.fullTeam),
          created_by: adminId,
        })
        .select('id'),
    );
    if (e.fullTeam) continue;

    const counts = e.slots ?? { obs: 1, sosmed: 1, perkap: 1 };
    for (const code of ['obs', 'sosmed', 'perkap'] as const) {
      const [slot] = await must(
        db.from('event_slots')
          .insert({ event_id: event.id, position_id: posId.get(code), required_count: counts[code] })
          .select('id'),
      );
      const names = e.people?.[code] ?? [];
      for (const name of names) {
        const pid = idOf(name);
        // original_profile_id = snapshot saat terbit (seperti publish_month nanti)
        await must(db.from('assignments').insert({ slot_id: slot.id, event_id: event.id, profile_id: pid, original_profile_id: pid }).select('id'));
      }
    }
  }
  console.log(`+ ${m.month}/${m.year}: ${m.events.length} event dibuat (terbit)`);
}
