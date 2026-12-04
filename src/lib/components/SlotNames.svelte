<script lang="ts">
  import type { Cell } from '../schedule/model';
  import { nameOf } from '../stores/reference.svelte';
  import Avatar from './Avatar.svelte';

  let { cell, myId, compact = false }: { cell: Cell; myId: string; compact?: boolean } = $props();
</script>

{#if cell.kind === 'not_needed'}
  <span class="nn">Tidak diperlukan</span>
{:else if cell.kind === 'empty'}
  {#each { length: cell.required } as _, i (i)}
    <span class="chip unknown-chip">(?) Belum terisi</span>
  {/each}
{:else if cell.kind === 'filled'}
  {#each cell.people as p (p.assignmentId)}
    <span
      class="chip"
      class:compact
      class:mine={p.profileId === myId}
      class:changed={p.changed}
      title={p.changed && p.originalProfileId ? `Berubah dari jadwal awal · semula: ${nameOf(p.originalProfileId)}` : undefined}
    >
      <Avatar id={p.profileId} name={nameOf(p.profileId)} size={compact ? 18 : 22} />
      <span class="nm">{nameOf(p.profileId)}</span>
      {#if p.changed}<span class="mark" aria-label="berubah dari jadwal awal">⇄</span>{/if}
      {#if p.profileId === myId}<span class="sr-only">(tugasmu)</span>{/if}
    </span>
  {/each}
  {#each { length: cell.missing } as _, i (i)}
    <span class="chip unknown-chip">(?)</span>
  {/each}
{/if}

<style>
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px 3px 3px;
    border-radius: 999px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    font-size: 0.875rem;
    font-weight: 700;
    color: var(--text);
    max-width: 100%;
  }
  .chip.compact {
    gap: 5px;
    padding: 2px 8px 2px 2px;
    font-size: 0.8rem;
  }
  .nm {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chip.mine {
    font-weight: 800;
    border-color: var(--accent-strong);
    box-shadow: inset 0 0 0 1px var(--accent-strong);
  }
  .chip.changed {
    background: var(--changed-bg);
    color: var(--changed-text);
    border-color: var(--changed-ring);
    box-shadow: inset 0 0 0 1px var(--changed-ring);
  }
  .mark {
    font-weight: 800;
  }
  .unknown-chip {
    padding: 4px 10px;
    background: var(--unknown-bg);
    color: var(--unknown-text);
    border: 2px dashed var(--unknown-border);
    font-weight: 800;
    font-size: 0.8rem;
  }
  .nn {
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--nn-text);
  }
</style>
