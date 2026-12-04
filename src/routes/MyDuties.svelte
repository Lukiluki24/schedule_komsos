<script lang="ts">
  import { auth } from '../lib/stores/session.svelte';
  import { loadReference, positionName } from '../lib/stores/reference.svelte';
  import { fetchMyDuties, type MyDuty } from '../lib/api/schedule';
  import { formatJam, formatTanggalLengkap, currentYearMonth } from '../lib/format/date';
  import { href } from '../lib/router.svelte';

  let phase = $state<'loading' | 'ready' | 'error'>('loading');
  let duties = $state<MyDuty[]>([]);

  $effect(() => {
    const id = auth.profile?.id;
    if (!id) return;
    phase = 'loading';
    Promise.all([loadReference(), fetchMyDuties(id)])
      .then(([, d]) => {
        duties = d;
        phase = 'ready';
      })
      .catch((e) => {
        console.error(e);
        phase = 'error';
      });
  });

  const next = $derived(duties.find((d) => !d.isCancelled));
  const rest = $derived(duties.filter((d) => d !== next));
  const now = currentYearMonth();
</script>

<h1>Tugas Saya</h1>

{#if auth.profile?.uses_default_password}
  <p class="banner">
    Kamu masih memakai password awal. <a href={href('/profil')}>Ganti password</a> agar akunmu aman.
  </p>
{/if}

{#if phase === 'loading'}
  <p class="muted" role="status">Memuat tugas…</p>
{:else if phase === 'error'}
  <p class="error" role="alert">Gagal memuat tugas. Periksa koneksi lalu muat ulang.</p>
{:else if duties.length === 0}
  <div class="card">
    <p>Belum ada tugas mendatang untukmu di jadwal yang sudah terbit.</p>
    <a href={href(`/jadwal/${now.year}/${now.month}`)}>Lihat jadwal bulan ini</a>
  </div>
{:else}
  {#if next}
    <section class="card next" aria-label="Tugas berikutnya">
      <p class="label">Tugas berikutnya</p>
      <p class="pos">{next.fullTeam ? 'FULL TIM KOMSOS' : positionName(next.positionId)}</p>
      <p class="when">{formatTanggalLengkap(next.startsAt)} · {formatJam(next.startsAt)} WIB</p>
      <p class="muted">{next.title}</p>
      <a href={href(`/jadwal/${next.year}/${next.month}`)}>Lihat di jadwal</a>
    </section>
  {/if}

  {#if rest.length}
    <h2>Berikutnya</h2>
    <ul class="list">
      {#each rest as d (d.key)}
        <li class="card" class:cancelled={d.isCancelled}>
          <div>
            <strong>{formatTanggalLengkap(d.startsAt)}</strong>
            <span class="muted"> · {formatJam(d.startsAt)}</span>
          </div>
          <div>
            <span class="badge">{d.fullTeam ? 'FULL TIM' : positionName(d.positionId)}</span>
            <span class="muted">{d.title}</span>
            {#if d.isCancelled}<strong> · Dibatalkan</strong>{/if}
          </div>
        </li>
      {/each}
    </ul>
  {/if}
{/if}

<style>
  .next {
    border-left: 5px solid var(--primary);
    margin-bottom: 1.25rem;
  }
  .next p {
    margin: 0 0 0.25rem;
  }
  .label {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--muted);
  }
  .pos {
    font-size: 1.5rem;
    font-weight: 700;
  }
  .when {
    font-size: 1.05rem;
  }
  h2 {
    font-size: 1.05rem;
  }
  .list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 0.5rem;
  }
  .list li {
    display: grid;
    gap: 0.25rem;
    padding: 0.75rem 1rem;
  }
  .cancelled {
    opacity: 0.6;
  }
</style>
