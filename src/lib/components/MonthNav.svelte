<script lang="ts">
  import { formatBulan, shiftMonth } from '../format/date';
  import { href } from '../router.svelte';
  import Icon from './Icon.svelte';

  let { year, month, base }: { year: number; month: number; base: string } = $props();
  const prev = $derived(shiftMonth(year, month, -1));
  const next = $derived(shiftMonth(year, month, 1));
</script>

<div class="month-nav">
  <a class="btn icon-btn" href={href(`${base}/${prev.year}/${prev.month}`)} aria-label="Bulan sebelumnya: {formatBulan(prev.year, prev.month)}">
    <Icon name="chevL" stroke={2.4} />
  </a>
  <h1>{formatBulan(year, month)}</h1>
  <a class="btn icon-btn" href={href(`${base}/${next.year}/${next.month}`)} aria-label="Bulan berikutnya: {formatBulan(next.year, next.month)}">
    <Icon name="chevR" stroke={2.4} />
  </a>
</div>

<style>
  .month-nav {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  h1 {
    margin: 0;
    font-size: 1.2rem;
    white-space: nowrap;
  }
  .btn {
    width: 38px;
    height: 38px;
    min-height: 38px;
    border-radius: 12px;
    border: 1px solid var(--border);
  }
  @media (min-width: 900px) {
    h1 {
      font-size: 1.6rem;
    }
    .btn {
      width: 44px;
      height: 44px;
    }
  }
</style>
