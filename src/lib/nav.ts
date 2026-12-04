export interface NavItem {
  label: string;
  path: string;
  /** awalan path yang dianggap aktif */
  match: string;
  icon: string;
}

const now = new Date();
const ym = `${now.getFullYear()}/${now.getMonth() + 1}`;

export const memberNav: NavItem[] = [
  { label: 'Tugas Saya', path: '/', match: '/', icon: '★' },
  { label: 'Jadwal', path: `/jadwal/${ym}`, match: '/jadwal', icon: '▦' },
  { label: 'Riwayat', path: `/riwayat/${ym}`, match: '/riwayat', icon: '⇄' },
  { label: 'Ketersediaan', path: '/ketersediaan', match: '/ketersediaan', icon: '✕' },
  { label: 'Profil', path: '/profil', match: '/profil', icon: '●' },
];

export const adminNav: NavItem[] = [
  { label: 'Susun Jadwal', path: `/admin/jadwal/${ym}`, match: '/admin/jadwal', icon: '✎' },
  { label: 'Anggota', path: '/admin/anggota', match: '/admin/anggota', icon: '☰' },
  { label: 'Pengaturan', path: '/admin/pengaturan', match: '/admin/pengaturan', icon: '⚙' },
];

export function isActive(item: NavItem, path: string): boolean {
  return item.match === '/' ? path === '/' : path.startsWith(item.match);
}
