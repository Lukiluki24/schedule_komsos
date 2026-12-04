// Data yang jarang berubah (pos, anggota, tata tertib): dimuat sekali per sesi.
import { fetchReference, type Reference } from '../api/schedule';

export const ref = $state<{ data: Reference | null; error: string | null }>({ data: null, error: null });

let pending: Promise<Reference> | null = null;

export function loadReference(force = false): Promise<Reference> {
  if (ref.data && !force) return Promise.resolve(ref.data);
  if (!pending || force) {
    pending = fetchReference()
      .then((d) => {
        ref.data = d;
        ref.error = null;
        return d;
      })
      .catch((e) => {
        ref.error = 'Gagal memuat data anggota. Periksa koneksi.';
        pending = null;
        throw e;
      });
  }
  return pending;
}

export function nameOf(profileId: string): string {
  return ref.data?.members.find((m) => m.id === profileId)?.display_name ?? '?';
}

export function positionName(positionId: number | null): string {
  if (positionId === null) return 'FULL TIM';
  return ref.data?.positions.find((p) => p.id === positionId)?.short_name ?? '?';
}
