<script lang="ts">
  import { formatBulan, shiftMonth } from '../format/date';
  import { href } from '../router.svelte';

  let { year, month, base }: { year: number; month: number; base: string } = $props();
  const prev = $derived(shiftMonth(year, month, -1));
  const next = $derived(shiftMonth(year, month, 1));
</script>

<div class="month-nav">
  <a class="btn" href={href(`${base}/${prev.year}/${prev.month}`)} aria-label="Bulan sebelumnya: {formatBulan(prev.year, prev.month)}">‹</a>
  <h1>{formatBulan(year, month)}</h1>
  <a class="btn" href={href(`${base}/${next.year}/${next.month}`)} aria-label="Bulan berikutnya: {formatBulan(next.year, next.month)}">›</a>
</div>

<style>
  .month-nav {
    display: grid;
    grid-template-columns: 44px 1fr 44px;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
  }
  h1 {
    margin: 0;
    text-align: center;
    font-size: 1.35rem;
  }
  .btn {
    padding: 0;
    text-decoration: none;
    color: var(--text);
    font-size: 1.4rem;
  }
</style>
