<script lang="ts">
  import type { Cell } from '../schedule/model';
  import { nameOf } from '../stores/reference.svelte';

  let { cell, myId }: { cell: Cell; myId: string } = $props();
</script>

{#if cell.kind === 'not_needed'}
  <span class="dash" aria-label="Tidak diperlukan">—</span>
{:else if cell.kind === 'empty'}
  <span class="unknown" title="Belum terisi">(?)</span>
{:else if cell.kind === 'filled'}
  {#each cell.people as p, i (p.assignmentId)}
    {#if i > 0}<span class="sep">{' & '}</span>{/if}<span
      class:me={p.profileId === myId}
      class:changed={p.changed}
      title={p.changed && p.originalProfileId ? `Berubah dari jadwal awal · semula: ${nameOf(p.originalProfileId)}` : undefined}
      >{nameOf(p.profileId)}{#if p.changed}<span aria-label="(berubah)">{' ⇄'}</span>{/if}</span
    >
  {/each}
  {#each { length: cell.missing } as _, i (i)}
    <span class="sep">{' & '}</span><span class="unknown" title="Belum terisi">(?)</span>
  {/each}
{/if}

<style>
  .dash {
    color: var(--muted);
  }
</style>
