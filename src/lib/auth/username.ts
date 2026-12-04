// Aturan akun (SPEC: Autentikasi):
//   username      = nama tampilan tanpa spasi        ("Mas Denny" -> "MasDenny")
//   password awal = username diulang 3 kali          ("MasDennyMasDennyMasDenny")
//   email Auth    = lower(username)@komsos.local     (tidak pernah dilihat pengguna)

export const EMAIL_DOMAIN = 'komsos.local';

/** Nama tampilan -> username kanonik (huruf besar/kecil dipertahankan). */
export function toUsername(displayName: string): string {
  return displayName.replace(/\s+/g, '');
}

/** Apa pun yang diketik di kolom username -> email sintetis untuk Supabase Auth. */
export function usernameToEmail(input: string): string {
  return `${toUsername(input).toLowerCase()}@${EMAIL_DOMAIN}`;
}

export function defaultPassword(username: string): string {
  return toUsername(username).repeat(3);
}

/** Username valid: hanya huruf, angka, titik, garis bawah, minus. */
export function isValidUsername(username: string): boolean {
  return /^[A-Za-z0-9._-]{2,32}$/.test(username);
}
