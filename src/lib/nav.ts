import { currentYearMonth } from './format/date';

export interface NavItem {
  label: string;
  /** label pendek untuk bottom nav HP */
  short: string;
  path: string;
  /** awalan path yang dianggap aktif */
  match: string;
  icon: string;
}

const { year, month } = currentYearMonth();
const ym = `${year}/${month}`;

export const memberNav: NavItem[] = [
  { label: 'Tugas Saya', short: 'Tugas Saya', path: '/', match: '/', icon: 'star' },
  { label: 'Jadwal', short: 'Jadwal', path: `/jadwal/${ym}`, match: '/jadwal', icon: 'calendar' },
  { label: 'Riwayat', short: 'Riwayat', path: `/riwayat/${ym}`, match: '/riwayat', icon: 'swap' },
  { label: 'Ketersediaan', short: 'Libur', path: '/ketersediaan', match: '/ketersediaan', icon: 'xcircle' },
  { label: 'Profil', short: 'Profil', path: '/profil', match: '/profil', icon: 'user' },
];

export const adminNav: NavItem[] = [
  { label: 'Susun Jadwal', short: 'Susun', path: `/admin/jadwal/${ym}`, match: '/admin/jadwal', icon: 'edit' },
  { label: 'Anggota', short: 'Anggota', path: '/admin/anggota', match: '/admin/anggota', icon: 'users' },
  { label: 'Pengaturan', short: 'Atur', path: '/admin/pengaturan', match: '/admin/pengaturan', icon: 'gear' },
];

export function isActive(item: NavItem, path: string): boolean {
  return item.match === '/' ? path === '/' : path.startsWith(item.match);
}
