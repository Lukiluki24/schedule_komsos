<script lang="ts">
  let { text }: { text: string } = $props();
  const lines = $derived(text.split('\n').map((l) => l.trim()).filter(Boolean));
</script>

{#if lines.length}
  <section class="card rules">
    <h2>Tata tertib petugas</h2>
    <ol>
      {#each lines as l, i (i)}<li>{l}</li>{/each}
    </ol>
  </section>
{/if}

<style>
  .rules {
    margin-top: 16px;
    font-size: 0.9rem;
    color: var(--muted);
  }
  h2 {
    font-size: 1rem;
    color: var(--text);
  }
  ol {
    padding-left: 1.25rem;
    margin: 0;
    display: grid;
    gap: 4px;
  }
</style>
