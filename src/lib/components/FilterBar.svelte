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

<div class="filters" role="group" aria-label="Filter jadwal">
  {#each options as o (o.v)}
    <button type="button" class="chip" aria-pressed={value === o.v} onclick={() => (value = o.v)}>{o.label}</button>
  {/each}
</div>

<style>
  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .chip {
    min-height: 44px;
    padding: 0 0.9rem;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--primary-text);
    font-weight: 600;
  }
</style>
