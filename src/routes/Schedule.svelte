<script lang="ts">
  import type { Component } from 'svelte';
  import { fetchMonth } from '../lib/api/schedule';
  import { auth, isAdmin } from '../lib/stores/session.svelte';
  import { loadReference, ref } from '../lib/stores/reference.svelte';
  import { applyFilter, monthStats, sortPositions, type Filter } from '../lib/schedule/model';
  import type { ScheduleMonth } from '../lib/schedule/types';
  import { currentYearMonth } from '../lib/format/date';
  import MonthNav from '../lib/components/MonthNav.svelte';
  import FilterBar from '../lib/components/FilterBar.svelte';
  import Legend from '../lib/components/Legend.svelte';
  import ScheduleTable from '../lib/components/ScheduleTable.svelte';
  import RulesNote from '../lib/components/RulesNote.svelte';
  import Icon from '../lib/components/Icon.svelte';

  let { params }: { params: Record<string, string> } = $props();

  const ym = $derived.by(() => {
    const y = Number(params.tahun);
    const m = Number(params.bulan);
    return Number.isInteger(y) && Number.isInteger(m) && m >= 1 && m <= 12 && y >= 2000 && y <= 2100
      ? { year: y, month: m }
      : currentYearMonth();
  });

  let phase = $state<'loading' | 'ready' | 'error'>('loading');
  let data = $state<ScheduleMonth | null>(null);
  let filter = $state<Filter>('all');
  let ExportDialog = $state<Component<any> | null>(null);
  let exportOpen = $state(false);

  $effect(() => {
    const { year, month } = ym;
    let cancelled = false;
    phase = 'loading';
    Promise.all([loadReference(), fetchMonth(year, month)])
      .then(([, m]) => {
        if (cancelled) return;
        data = m;
        phase = 'ready';
      })
      .catch((e) => {
        console.error(e);
        if (!cancelled) phase = 'error';
      });
    return () => {
      cancelled = true;
    };
  });

  const myId = $derived(auth.profile?.id ?? '');
  const positions = $derived(sortPositions(ref.data?.positions ?? []));
  const events = $derived(data ? applyFilter(data.events, filter, myId) : []);
  const stats = $derived(data ? monthStats(data.events, myId) : null);

  async function openExport() {
    ExportDialog ??= (await import('../lib/components/ExportDialog.svelte')).default;
    exportOpen = true;
  }
</script>

<div class="toolbar page-title">
  <MonthNav year={ym.year} month={ym.month} base="/jadwal" />
  {#if data}
    <span class="badge {data.status === 'draft' ? 'badge-draft' : 'badge-published'}">
      ● {data.status === 'draft' ? 'Draft — belum terlihat anggota' : 'Terbit'}
    </span>
  {/if}
  {#if phase === 'ready' && data}
    <div class="actions">
      <FilterBar bind:value={filter} admin={isAdmin()} />
      <button class="btn export" type="button" onclick={openExport}><Icon name="download" />Ekspor</button>
    </div>
  {/if}
</div>

{#if phase === 'loading'}
  <p class="muted" role="status">Memuat jadwal…</p>
{:else if phase === 'error'}
  <p class="error" role="alert">Gagal memuat jadwal. Periksa koneksi lalu muat ulang.</p>
{:else if !data}
  <div class="card muted">
    {isAdmin() ? 'Jadwal bulan ini belum dibuat.' : 'Jadwal bulan ini belum diterbitkan.'}
  </div>
{:else}
  {#if stats}
    <div class="stats">
      <div class="card stat"><span class="ico i1"><Icon name="calendar" /></span><span><b>{stats.events}</b>Event bulan ini</span></div>
      <div class="card stat"><span class="ico i2">?</span><span><b>{stats.unfilled}</b>Pos belum terisi</span></div>
      <div class="card stat"><span class="ico i3"><Icon name="swap" /></span><span><b>{stats.changed}</b>Tugas berubah</span></div>
      <div class="card stat"><span class="ico i4"><Icon name="star" /></span><span><b>{stats.mine}</b>Tugas kamu</span></div>
    </div>
  {/if}

  <Legend />

  {#if events.length === 0}
    <div class="card muted">Tidak ada event untuk filter ini.</div>
  {:else}
    <ScheduleTable {events} {positions} {myId} />
  {/if}

  <RulesNote text={ref.data?.rulesText ?? ''} />

  {#if ExportDialog && exportOpen}
    <ExportDialog month={data} {positions} rulesText={ref.data?.rulesText ?? ''} onclose={() => (exportOpen = false)} />
  {/if}
{/if}

<style>
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
  }
  .actions {
    margin-left: auto;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .export {
    border: 1px solid var(--border);
    color: var(--primary);
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 12px;
  }
  .stat {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px;
  }
  .stat > span:last-child {
    display: flex;
    flex-direction: column;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--muted);
    line-height: 1.3;
  }
  .stat b {
    font-size: 1.6rem;
    font-weight: 800;
    color: var(--text);
  }
  .ico {
    width: 44px;
    height: 44px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-weight: 800;
    font-size: 1.1rem;
  }
  .i1 { background: var(--obs-bg); color: var(--obs-fg); }
  .i2 { background: var(--unknown-bg); color: var(--unknown-text); }
  .i3 { background: var(--changed-bg); color: var(--changed-text); }
  .i4 { background: var(--sosmed-bg); color: var(--sosmed-fg); }
</style>
