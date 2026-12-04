<script lang="ts">
  let { title, milestone, children }: { title: string; milestone: string; children?: import('svelte').Snippet } = $props();
</script>

<h1>{title}</h1>
{@render children?.()}
<div class="card muted">Halaman ini dikerjakan di {milestone}.</div>
