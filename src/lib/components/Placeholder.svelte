<script lang="ts">
  let { title, milestone, children }: { title: string; milestone: string; children?: import('svelte').Snippet } = $props();
</script>

<h1 class="page-title">{title}</h1>
{@render children?.()}
<div class="card soon">
  <span class="pill">Segera hadir</span>
  <p>Halaman ini dikerjakan di {milestone}.</p>
</div>

<style>
  .soon {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .soon p {
    margin: 0;
    color: var(--muted);
    font-weight: 600;
  }
  .pill {
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--accent);
    color: var(--accent-text);
    font-size: 0.75rem;
    font-weight: 800;
  }
</style>
