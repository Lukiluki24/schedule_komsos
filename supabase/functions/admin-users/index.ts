// Edge Function admin-users — satu-satunya tempat service_role dipakai.
// Aksi: create | reset_password | set_active | set_role. Hanya admin aktif yang boleh memanggil.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

const EMAIL_DOMAIN = 'komsos.local';
const toUsername = (s: string) => s.replace(/\s+/g, '');
const toEmail = (u: string) => `${toUsername(u).toLowerCase()}@${EMAIL_DOMAIN}`;
const defaultPassword = (u: string) => toUsername(u).repeat(3);
const BAN_FOREVER = '876000h'; // ~100 tahun

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

type Body =
  | { action: 'create'; display_name: string; username?: string; role?: 'admin' | 'member'; whatsapp?: string; positions?: string[] }
  | { action: 'reset_password'; user_id: string }
  | { action: 'set_active'; user_id: string; active: boolean }
  | { action: 'set_role'; user_id: string; role: 'admin' | 'member' };

async function audit(db: SupabaseClient, actor: string, action: string, id: string, after: unknown) {
  await db.from('audit_log').insert({ actor_id: actor, action, entity: 'profiles', entity_id: id, after });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method tidak didukung.' }, 405);

  const url = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!serviceKey) return json({ error: 'SERVICE_ROLE_KEY belum di-set.' }, 500);
  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  // 1. Pastikan pemanggil adalah admin aktif.
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'Belum login.' }, 401);
  const { data: who, error: whoErr } = await db.auth.getUser(token);
  if (whoErr || !who.user) return json({ error: 'Sesi tidak valid.' }, 401);
  const { data: caller } = await db
    .from('profiles').select('id, role, is_active').eq('id', who.user.id).maybeSingle();
  if (!caller || caller.role !== 'admin' || !caller.is_active) {
    return json({ error: 'Hanya admin yang boleh mengelola akun.' }, 403);
  }

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Body harus JSON.' }, 400);
  }

  switch (body.action) {
    case 'create': {
      const display = body.display_name?.trim();
      if (!display) return json({ error: 'Nama tampilan wajib diisi.' }, 400);
      const username = toUsername(body.username?.trim() || display);
      if (!/^[A-Za-z0-9._-]{2,32}$/.test(username)) {
        return json({ error: 'Username hanya boleh huruf, angka, titik, garis bawah, minus (2–32 karakter).' }, 400);
      }
      const { data, error } = await db.auth.admin.createUser({
        email: toEmail(username),
        password: defaultPassword(username),
        email_confirm: true,
        user_metadata: { username, display_name: display },
      });
      if (error) {
        const dup = /already|exists|registered/i.test(error.message);
        return json({ error: dup ? `Username ${username} sudah dipakai.` : error.message }, dup ? 409 : 400);
      }
      const id = data.user.id;
      // Profil dibuat oleh trigger handle_new_user; lengkapi field tambahan.
      await db.from('profiles').update({
        role: body.role ?? 'member',
        whatsapp: body.whatsapp ?? null,
      }).eq('id', id);
      if (body.positions?.length) {
        const { data: pos } = await db.from('positions').select('id, code').in('code', body.positions);
        if (pos?.length) {
          await db.from('member_positions').insert(pos.map((p) => ({ profile_id: id, position_id: p.id })));
        }
      }
      await audit(db, caller.id, 'create_user', id, { username, display_name: display, role: body.role ?? 'member' });
      return json({ id, username, password: defaultPassword(username) });
    }

    case 'reset_password': {
      const { data: p } = await db.from('profiles').select('username').eq('id', body.user_id).maybeSingle();
      if (!p) return json({ error: 'Akun tidak ditemukan.' }, 404);
      const { error } = await db.auth.admin.updateUserById(body.user_id, { password: defaultPassword(p.username) });
      if (error) return json({ error: error.message }, 400);
      await db.from('profiles').update({ uses_default_password: true }).eq('id', body.user_id);
      await audit(db, caller.id, 'reset_password', body.user_id, null);
      return json({ ok: true, password: defaultPassword(p.username) });
    }

    case 'set_active': {
      if (body.user_id === caller.id && !body.active) {
        return json({ error: 'Tidak bisa menonaktifkan akun sendiri.' }, 400);
      }
      const { error } = await db.auth.admin.updateUserById(body.user_id, {
        ban_duration: body.active ? 'none' : BAN_FOREVER,
      });
      if (error) return json({ error: error.message }, 400);
      await db.from('profiles').update({ is_active: body.active }).eq('id', body.user_id);
      await audit(db, caller.id, body.active ? 'activate_user' : 'deactivate_user', body.user_id, { is_active: body.active });
      return json({ ok: true });
    }

    case 'set_role': {
      if (body.user_id === caller.id && body.role !== 'admin') {
        return json({ error: 'Tidak bisa mencabut peran admin dari akun sendiri.' }, 400);
      }
      const { error } = await db.from('profiles').update({ role: body.role }).eq('id', body.user_id);
      if (error) return json({ error: error.message }, 400);
      await audit(db, caller.id, 'set_role', body.user_id, { role: body.role });
      return json({ ok: true });
    }

    default:
      return json({ error: 'Aksi tidak dikenal.' }, 400);
  }
});
