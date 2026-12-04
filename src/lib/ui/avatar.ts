// Warna avatar per anggota: tetap untuk orang yang sama (hash dari id), kontras dengan teks putih.
const PALETTE = [
  '#1d4ed8', '#0369a1', '#c2410c', '#0f766e', '#be185d', '#7e22ce',
  '#a16207', '#be123c', '#6d28d9', '#0e7490', '#475569', '#047857',
];

export function avatarColor(key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

/** "Mas Denny" -> "MD", "Kevin" -> "KE" */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const s = parts.length > 1 ? parts[0][0] + parts[1][0] : name.trim().slice(0, 2);
  return s.toUpperCase();
}
