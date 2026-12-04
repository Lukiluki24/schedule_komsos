<script lang="ts">
  let { text }: { text: string } = $props();
  const lines = $derived(text.split('\n').map((l) => l.trim()).filter(Boolean));
</script>

{#if lines.length}
  <section class="rules">
    <h2>Tata tertib petugas</h2>
    <ol>
      {#each lines as l, i (i)}<li>{l}</li>{/each}
    </ol>
  </section>
{/if}

<style>
  .rules {
    margin-top: 1.5rem;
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
  }
</style>
