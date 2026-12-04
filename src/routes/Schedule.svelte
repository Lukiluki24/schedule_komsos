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

  async function openExport() {
    ExportDialog ??= (await import('../lib/components/ExportDialog.svelte')).default;
    exportOpen = true;
  }
</script>

<div class="head page-title">
  <div class="row1">
    <MonthNav year={ym.year} month={ym.month} base="/jadwal" />
    {#if data?.status === 'draft'}<span class="badge badge-draft">Draft</span>{/if}
    {#if phase === 'ready' && data}
      <button class="btn export" type="button" onclick={openExport} aria-label="Ekspor jadwal">
        <Icon name="download" /><span class="export-label">Ekspor</span>
      </button>
    {/if}
  </div>
  {#if phase === 'ready' && data}
    <FilterBar bind:value={filter} admin={isAdmin()} />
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
  {#if events.length === 0}
    <div class="card muted">Tidak ada event untuk filter ini.</div>
  {:else}
    <ScheduleTable {events} {positions} {myId} />
  {/if}

  <Legend />
  <RulesNote text={ref.data?.rulesText ?? ''} />

  {#if ExportDialog && exportOpen}
    <ExportDialog month={data} {positions} rulesText={ref.data?.rulesText ?? ''} onclose={() => (exportOpen = false)} />
  {/if}
{/if}

<style>
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
    margin-bottom: 12px;
  }
  .row1 {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1 1 auto;
  }
  .export {
    margin-left: auto;
    min-height: 40px;
    padding: 0 12px;
    border: 1px solid var(--border);
    color: var(--primary);
  }
  .export-label {
    display: none;
  }
  @media (max-width: 899px) {
    .head :global(.segmented) {
      width: 100%;
    }
  }
  @media (min-width: 900px) {
    .row1 {
      flex: 0 1 auto;
    }
    .export {
      order: 2;
    }
    .export-label {
      display: inline;
    }
    .head :global(.segmented) {
      margin-left: auto;
    }
  }
</style>
