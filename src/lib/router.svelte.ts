// Hash router kecil: rute "#/jadwal/2026/12" -> pola "/jadwal/:tahun/:bulan".
// Hash routing dipilih agar hosting statis tidak butuh fallback _redirects.

export { match, type Params } from './match';

function currentPath(): string {
  const h = location.hash.replace(/^#/, '');
  return h.startsWith('/') ? h : '/';
}

export const route = $state({ path: currentPath() });

window.addEventListener('hashchange', () => {
  route.path = currentPath();
});

export function navigate(path: string, replace = false): void {
  const url = `#${path}`;
  if (replace) {
    history.replaceState(null, '', url);
    route.path = path;
  } else {
    location.hash = path;
  }
}

export function href(path: string): string {
  return `#${path}`;
}
