<script lang="ts">
  import type { Component } from 'svelte';
  import { fetchMonth } from '../lib/api/schedule';
  import { auth, isAdmin } from '../lib/stores/session.svelte';
  import { loadReference, ref } from '../lib/stores/reference.svelte';
  import { applyFilter, sortPositions, type Filter } from '../lib/schedule/model';
  import type { ScheduleMonth } from '../lib/schedule/types';
  import { currentYearMonth } from '../lib/format/date';
  import MonthNav from '../lib/components/MonthNav.svelte';
  import FilterBar from '../lib/components/FilterBar.svelte';
  import Legend from '../lib/components/Legend.svelte';
  import ScheduleTable from '../lib/components/ScheduleTable.svelte';
  import RulesNote from '../lib/components/RulesNote.svelte';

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

  async function openExport() {
    ExportDialog ??= (await import('../lib/components/ExportDialog.svelte')).default;
    exportOpen = true;
  }
</script>

<MonthNav year={ym.year} month={ym.month} base="/jadwal" />

{#if phase === 'loading'}
  <p class="muted" role="status">Memuat jadwal…</p>
{:else if phase === 'error'}
  <p class="error" role="alert">Gagal memuat jadwal. Periksa koneksi lalu muat ulang.</p>
{:else if !data}
  <div class="card muted">
    {isAdmin() ? 'Jadwal bulan ini belum dibuat.' : 'Jadwal bulan ini belum diterbitkan.'}
  </div>
{:else}
  <div class="toolbar">
    {#if data.status === 'draft'}<span class="badge badge-draft">Draft — belum terlihat anggota</span>{/if}
    <FilterBar bind:value={filter} admin={isAdmin()} />
    <button class="btn" type="button" onclick={openExport}>Ekspor</button>
  </div>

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
    gap: 0.5rem 0.75rem;
  }
  .toolbar .btn {
    margin-left: auto;
  }
</style>
