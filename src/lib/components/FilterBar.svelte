<script lang="ts">
  import type { Filter } from '../schedule/model';

  let { value = $bindable(), admin }: { value: Filter; admin: boolean } = $props();

  const options = $derived<{ v: Filter; label: string }[]>([
    { v: 'all', label: 'Semua' },
    { v: 'mine', label: 'Tugas saya' },
    ...(admin ? [{ v: 'unfilled' as Filter, label: 'Belum terisi' }] : []),
    { v: 'changed', label: 'Berubah' },
  ]);
</script>

<div class="segmented" role="group" aria-label="Filter jadwal">
  {#each options as o (o.v)}
    <button type="button" aria-pressed={value === o.v} onclick={() => (value = o.v)}>{o.label}</button>
  {/each}
</div>

<style>
  .segmented {
    border: 1px solid var(--border);
    flex-wrap: nowrap;
    padding: 3px;
    border-radius: 14px;
  }
  .segmented button {
    flex: 1 1 auto;
    min-height: 36px;
    padding: 0 0.7rem;
    border-radius: 11px;
    font-size: 0.8rem;
    white-space: nowrap;
  }
</style>
