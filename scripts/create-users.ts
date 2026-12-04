// Membuat akun awal semua anggota sekaligus. Jalankan SEKALI dari laptop:
//   npm run create-users
// Butuh .env.local berisi VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.
// Aman dijalankan ulang: akun yang sudah ada dilewati.
import { createClient } from '@supabase/supabase-js';
import { defaultPassword, toUsername, usernameToEmail } from '../src/lib/auth/username.ts';

// nama tampilan, pos keahlian (kosongkan bila belum tahu)
const MEMBERS: Array<[display: string, positions: string[]]> = [
  ['Lucky', ['obs']],
  ['Kevin', ['obs']],
  ['Dalton', ['obs']],
  ['Angga Jr', ['obs']],
  ['Cicil', ['sosmed']],
  ['Elsa', ['sosmed']],
  ['Jansen', ['sosmed']],
  ['Frishy', ['sosmed']],
  ['Yaya', ['sosmed']],
  ['Ka Tiara', ['sosmed']],
  ['Mas Denny', ['perkap']],
  ['Mas Angga', ['perkap']],
];

const url = process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error('Isi VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local dulu.');
  process.exit(1);
}

const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

const { data: positions, error: posErr } = await db.from('positions').select('id, code');
if (posErr) throw posErr;
const posId = new Map(positions.map((p) => [p.code as string, p.id as number]));

for (const [display, skills] of MEMBERS) {
  const username = toUsername(display);
  const { data, error } = await db.auth.admin.createUser({
    email: usernameToEmail(username),
    password: defaultPassword(username),
    email_confirm: true,
    user_metadata: { username, display_name: display },
  });
  if (error) {
    console.log(`- ${username}: dilewati (${error.message})`);
    continue;
  }
  const rows = skills.filter((c) => posId.has(c)).map((c) => ({ profile_id: data.user.id, position_id: posId.get(c) }));
  if (rows.length) await db.from('member_positions').insert(rows);
  console.log(`+ ${username} dibuat (password awal: ${defaultPassword(username)})`);
}

console.log('\nSelesai. Jadikan koordinator admin lewat SQL editor:');
console.log("  update public.profiles set role = 'admin' where lower(username) = 'lucky';");
