import type { Session } from '@supabase/supabase-js';
import { supabase } from '../supabase';
import { usernameToEmail } from '../auth/username';

export type Role = 'admin' | 'member';

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  role: Role;
  is_active: boolean;
  uses_default_password: boolean;
  whatsapp: string | null;
}

export const auth = $state<{
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
}>({ ready: false, session: null, profile: null });

export const isAdmin = () => auth.profile?.role === 'admin';

const PROFILE_COLUMNS = 'id, username, display_name, role, is_active, uses_default_password, whatsapp';

async function loadProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();
  if (error) {
    console.error(error);
    return null;
  }
  return data as Profile | null;
}

async function applySession(session: Session | null): Promise<void> {
  auth.session = session;
  auth.profile = session ? await loadProfile(session.user.id) : null;
  // Akun nonaktif diblokir juga di Auth (ban), ini hanya jaring pengaman.
  if (auth.profile && !auth.profile.is_active) {
    await supabase.auth.signOut();
    auth.session = null;
    auth.profile = null;
  }
}

export async function initAuth(): Promise<void> {
  const { data } = await supabase.auth.getSession();
  await applySession(data.session);
  auth.ready = true;

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      auth.session = null;
      auth.profile = null;
    } else if (event === 'TOKEN_REFRESHED') {
      auth.session = session;
    } else if (event === 'SIGNED_IN' && session?.user.id !== auth.session?.user.id) {
      // Jangan await di dalam callback (bisa deadlock di supabase-js).
      setTimeout(() => void applySession(session), 0);
    }
  });
}

export async function signIn(username: string, password: string): Promise<string | null> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: usernameToEmail(username),
    password,
  });
  if (error) {
    if (/banned/i.test(error.message)) return 'Akun ini dinonaktifkan. Hubungi admin.';
    if (/invalid login/i.test(error.message)) return 'Username atau password salah.';
    return 'Gagal masuk. Periksa koneksi lalu coba lagi.';
  }
  await applySession(data.session);
  if (!auth.profile) return 'Akun belum terdaftar sebagai anggota. Hubungi admin.';
  return null;
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function changePassword(newPassword: string): Promise<string | null> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return error.message;
  await supabase.rpc('mark_password_changed');
  if (auth.profile) auth.profile.uses_default_password = false;
  return null;
}
