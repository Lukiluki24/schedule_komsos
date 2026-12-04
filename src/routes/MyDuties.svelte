<script lang="ts">
  import { auth } from '../lib/stores/session.svelte';
  import { loadReference, nameOf, positionCode, positionFullName, positionName } from '../lib/stores/reference.svelte';
  import { fetchEventPeople, fetchMyDuties, type MyDuty } from '../lib/api/schedule';
  import {
    HARI, currentWeekDays, currentYearMonth, dayDiff, formatJam, formatTanggalLengkap, greeting, relativeDay, wib,
  } from '../lib/format/date';
  import { href } from '../lib/router.svelte';
  import Icon from '../lib/components/Icon.svelte';
  import Avatar from '../lib/components/Avatar.svelte';

  let phase = $state<'loading' | 'ready' | 'error'>('loading');
  let duties = $state<MyDuty[]>([]);
  let partners = $state<string[]>([]);

  const now = new Date();
  const ym = currentYearMonth(now);
  const week = currentWeekDays(now);

  $effect(() => {
    const id = auth.profile?.id;
    if (!id) return;
    phase = 'loading';
    Promise.all([loadReference(), fetchMyDuties(id)])
      .then(async ([, d]) => {
        duties = d;
        phase = 'ready';
        const first = d.find((x) => !x.isCancelled && !x.fullTeam);
        if (first) {
          const people = await fetchEventPeople(first.eventId).catch(() => []);
          partners = people.filter((p) => p.profileId !== id).map((p) => p.profileId);
        }
      })
      .catch((e) => {
        console.error(e);
        phase = 'error';
      });
  });

  const next = $derived(duties.find((d) => !d.isCancelled));
  const rest = $derived(duties.filter((d) => d !== next));
  const dutyDays = $derived(new Set(duties.filter((d) => !d.isCancelled).map((d) => wib(d.startsAt).dayNumber)));
  const today = wib(now).dayNumber;

  function countdown(iso: string): string {
    const ms = Date.parse(iso) - Date.now();
    if (ms <= 0) return 'Sedang berlangsung';
    const h = Math.floor(ms / 3_600_000);
    if (h < 1) return `Mulai ${Math.max(1, Math.round(ms / 60_000))} menit lagi`;
    if (h < 24) return `Mulai ${h} jam lagi`;
    return `${dayDiff(iso, now)} hari lagi`;
  }

  const posClass = (positionId: number | null) => `pos-${positionCode(positionId) ?? 'full'}`;
</script>

<header class="page-head hello">
  <div class="top">
    <div class="who">
      <span class="soft">{greeting(now)},</span>
      <span class="name">{auth.profile?.display_name}</span>
    </div>
    {#if auth.profile}
      <a href={href('/profil')} aria-label="Profil">
        <Avatar id={auth.profile.id} name={auth.profile.display_name} size={44} ring="var(--accent)" />
      </a>
    {/if}
  </div>

  <ol class="week" aria-label="Minggu ini">
    {#each week as iso (iso)}
      {@const p = wib(iso)}
      <li class:today={p.dayNumber === today} class:sunday={p.weekday === 0}>
        <span class="dn">{HARI[p.weekday].slice(0, 3)}</span>
        <span class="dd">{p.day}</span>
        <span class="dot" class:on={dutyDays.has(p.dayNumber)} aria-label={dutyDays.has(p.dayNumber) ? 'ada tugas' : undefined}></span>
      </li>
    {/each}
  </ol>
</header>

{#if auth.profile?.uses_default_password}
  <p class="banner">
    <Icon name="lock" />
    <span>Kamu masih memakai password awal.</span>
    <a href={href('/profil')}>Ganti</a>
  </p>
{/if}

{#if phase === 'loading'}
  <p class="muted" role="status">Memuat tugas…</p>
{:else if phase === 'error'}
  <p class="error" role="alert">Gagal memuat tugas. Periksa koneksi lalu muat ulang.</p>
{:else}
  <div class="layout">
    <div class="main-col">
      {#if next}
        <section class="hero" aria-label="Tugas berikutnya">
          <div class="hero-top">
            <span class="pill">{relativeDay(next.startsAt, now).toUpperCase()} · {formatJam(next.startsAt)} WIB</span>
            <span class="count">{countdown(next.startsAt)}</span>
          </div>
          <span class="soft">Tugas berikutnya</span>
          <span class="pos">{positionFullName(next.positionId)}</span>
          <span class="soft">{next.title} · {formatTanggalLengkap(next.startsAt)}</span>
          {#if next.fullTeam}
            <span class="soft">Semua anggota aktif bertugas.</span>
          {:else if partners.length}
            <div class="partners">
              {#each partners.slice(0, 4) as pid (pid)}
                <Avatar id={pid} name={nameOf(pid)} size={28} ring="#ffffff" />
              {/each}
              <span>Bertugas bersama <b>{partners.map(nameOf).join(', ')}</b></span>
            </div>
          {/if}
          <div class="hero-actions">
            <a class="btn btn-primary" href={href(`/jadwal/${next.year}/${next.month}`)}>
              <Icon name="calendar" />Lihat di jadwal
            </a>
          </div>
        </section>
      {:else}
        <section class="card empty">
          <p>Belum ada tugas mendatang untukmu di jadwal yang sudah terbit.</p>
          <a class="btn btn-primary" href={href(`/jadwal/${ym.year}/${ym.month}`)}>Lihat jadwal bulan ini</a>
        </section>
      {/if}
    </div>

    <section class="side-col" aria-labelledby="next-title">
      <div class="list-head">
        <h2 id="next-title">Berikutnya</h2>
        <a href={href(`/jadwal/${ym.year}/${ym.month}`)}>Semua</a>
      </div>
      {#if rest.length === 0}
        <p class="muted">Tidak ada tugas lain.</p>
      {:else}
        <ul class="list">
          {#each rest as d (d.key)}
            {@const p = wib(d.startsAt)}
            <li class="card item" class:cancelled={d.isCancelled}>
              <span class="date {posClass(d.positionId)}">
                <span class="dow">{HARI[p.weekday].slice(0, 3).toUpperCase()}</span>
                <span class="day">{p.day}</span>
              </span>
              <span class="info">
                <strong>{d.title}</strong>
                <span class="muted">{HARI[p.weekday]} · {formatJam(d.startsAt)} WIB{d.isCancelled ? ' · Dibatalkan' : ''}</span>
              </span>
              <span class="pos-chip {posClass(d.positionId)}">{d.fullTeam ? 'FULL TIM' : positionName(d.positionId)}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  </div>
{/if}

<style>
  .hello {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .top a {
    border-radius: 50%;
    display: flex;
  }
  .who {
    display: flex;
    flex-direction: column;
  }
  .soft {
    color: var(--header-soft);
    font-size: 0.9rem;
  }
  .name {
    font-size: 1.5rem;
    font-weight: 800;
  }
  .week {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 4px;
  }
  .week li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    padding: 8px 0;
    border-radius: 14px;
    color: var(--header-text);
  }
  .week li.sunday {
    color: #ffd1db;
  }
  .week li.today {
    background: var(--accent);
    color: var(--accent-text);
  }
  .dn {
    font-size: 0.75rem;
    font-weight: 700;
  }
  .dd {
    font-size: 1.05rem;
    font-weight: 800;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
  .dot.on {
    background: var(--accent);
  }
  .today .dot.on {
    background: var(--header-bg);
  }

  .layout {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-start;
  }
  .main-col {
    flex: 3 1 380px;
    min-width: 0;
    display: grid;
    gap: 14px;
  }
  .side-col {
    flex: 2 1 320px;
    min-width: 0;
  }

  .hero {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 18px;
    border-radius: var(--radius-lg);
    background: var(--hero-bg);
    color: var(--hero-text);
  }
  .hero .soft {
    color: var(--hero-soft);
  }
  .hero-top {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: space-between;
    margin-bottom: 6px;
  }
  .pill,
  .count {
    font-size: 0.75rem;
    font-weight: 800;
    padding: 5px 10px;
    border-radius: 999px;
  }
  .pill {
    background: var(--hero-pill);
    letter-spacing: 0.04em;
  }
  .count {
    background: var(--accent);
    color: var(--accent-text);
  }
  .pos {
    font-size: 1.75rem;
    font-weight: 800;
    line-height: 1.1;
  }
  .partners {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
    font-size: 0.875rem;
    color: var(--hero-soft);
  }
  .hero-actions {
    display: flex;
    gap: 10px;
    margin-top: 10px;
  }
  .hero-actions .btn {
    flex: 1;
  }

  .empty p {
    margin-top: 0;
  }

  /* HP: ukuran ringkas */
  @media (max-width: 899px) {
    .hello {
      gap: 12px;
      padding: 14px 16px 12px;
    }
    .name {
      font-size: 1.2rem;
    }
    .soft {
      font-size: 0.8rem;
    }
    .week li {
      padding: 5px 0;
      border-radius: 11px;
    }
    .dn {
      font-size: 0.65rem;
    }
    .dd {
      font-size: 0.9rem;
    }
    .hero {
      padding: 14px;
      gap: 4px;
      border-radius: 18px;
    }
    .hero .soft {
      font-size: 0.8rem;
    }
    .pill,
    .count {
      font-size: 0.68rem;
      padding: 4px 8px;
    }
    .pos {
      font-size: 1.35rem;
    }
    .partners {
      font-size: 0.8rem;
    }
    .hero-actions {
      margin-top: 6px;
    }
    .hero-actions .btn {
      min-height: 40px;
      font-size: 0.875rem;
    }
    .list-head h2 {
      font-size: 1rem;
    }
    .list {
      gap: 8px;
    }
    .item {
      padding: 10px;
      gap: 10px;
      border-radius: 16px;
    }
    .date {
      width: 42px;
      height: 46px;
      border-radius: 12px;
    }
    .dow {
      font-size: 0.62rem;
    }
    .day {
      font-size: 1.05rem;
    }
    .info strong {
      font-size: 0.875rem;
    }
    .info .muted {
      font-size: 0.75rem;
    }
    .item :global(.pos-chip) {
      font-size: 0.66rem;
      padding: 3px 8px;
    }
  }

  .list-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 10px;
  }
  .list-head h2 {
    margin: 0;
    font-size: 1.1rem;
  }
  .list-head a {
    text-decoration: none;
    font-weight: 700;
  }
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 10px;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
  }
  .item.cancelled {
    opacity: 0.6;
  }
  .date {
    width: 50px;
    height: 54px;
    border-radius: 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .date.pos-full {
    background: var(--primary-soft);
    color: var(--text);
  }
  .dow {
    font-size: 0.7rem;
    font-weight: 800;
  }
  .day {
    font-size: 1.25rem;
    font-weight: 800;
    line-height: 1;
  }
  .info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .info .muted {
    font-size: 0.875rem;
    font-weight: 600;
  }
</style>
