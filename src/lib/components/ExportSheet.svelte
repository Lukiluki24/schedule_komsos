<script lang="ts">
  // Lembar untuk ekspor PNG/PDF: meniru spreadsheet tim, selalu warna terang agar hasil cetak konsisten.
  import type { Position, ScheduleMonth } from '../schedule/types';
  import { cellFor, sortEvents } from '../schedule/model';
  import { groupByWeek } from '../format/weeks';
  import { BULAN, formatJam, formatTanggalPendek, isSunday } from '../format/date';
  import { nameOf } from '../stores/reference.svelte';

  let { month, positions, rulesText, el = $bindable() }: {
    month: ScheduleMonth;
    positions: Position[];
    rulesText: string;
    el?: HTMLElement;
  } = $props();

  const WEEK_COLORS = ['#d9ead3', '#ead1f5', '#d5c6ec', '#cfe2f3'];
  const weeks = $derived(groupByWeek(sortEvents(month.events)));
  const rules = $derived(rulesText.split('\n').map((l) => l.trim()).filter(Boolean));
</script>

<div class="sheet" bind:this={el}>
  <div class="head">
    <div class="t1">SHIFT SCHEDULE / JADWAL TUGAS KOMSOS</div>
    <div class="t2">{BULAN[month.month - 1].toUpperCase()} {month.year}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Tanggal/Hari</th>
        <th>Jam</th>
        {#each positions as p (p.id)}<th style="background:{p.color}">{p.name}</th>{/each}
        <th>Ket.</th>
      </tr>
    </thead>
    <tbody>
      {#each weeks as w (w.index)}
        <tr><th colspan={positions.length + 3} style="background:{WEEK_COLORS[w.index % 4]}">{w.label}</th></tr>
        {#each w.items as e (e.id)}
          <tr class:cancelled={e.is_cancelled}>
            <td class:sunday={isSunday(e.starts_at)} class="nowrap">{formatTanggalPendek(e.starts_at)}</td>
            <td>{formatJam(e.starts_at)}</td>
            {#if e.is_full_team}
              <td colspan={positions.length} class="full">FULL TIM KOMSOS</td>
            {:else}
              {#each positions as p (p.id)}
                {@const c = cellFor(e, p.id)}
                {#if c.kind === 'not_needed'}
                  <td class="nn">—</td>
                {:else if c.kind === 'empty'}
                  <td class="unk">(?)</td>
                {:else if c.kind === 'filled'}
                  <td class:chg={c.people.some((x) => x.changed)}>
                    {c.people.map((x) => nameOf(x.profileId) + (x.changed ? ' ⇄' : '')).join(' & ')}{c.missing ? ' & (?)' : ''}
                  </td>
                {:else}
                  <td></td>
                {/if}
              {/each}
            {/if}
            <td>{e.is_cancelled ? 'Dibatalkan' : e.kind !== 'misa_rutin' ? e.title : (e.notes ?? '-')}</td>
          </tr>
        {/each}
      {/each}
    </tbody>
  </table>
  {#if month.events.some((e) => e.event_slots.some((s) => s.assignments.some((a) => a.is_changed && !a.marker_cleared)))}
    <p class="legend"><span class="chg">⇄ biru</span> = berubah dari jadwal awal</p>
  {/if}
  {#if rules.length}
    <div class="rules">
      <strong>Tata tertib petugas:</strong>
      <ol>{#each rules as r, i (i)}<li>{r}</li>{/each}</ol>
    </div>
  {/if}
</div>

<style>
  .sheet {
    width: 900px;
    padding: 24px;
    background: #fff;
    color: #111;
    font: 14px/1.4 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  }
  .head {
    text-align: center;
    margin-bottom: 12px;
  }
  .t1 {
    font-weight: 800;
    font-size: 18px;
  }
  .t2 {
    font-weight: 700;
    font-size: 16px;
    margin-top: 2px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
  }
  th,
  td {
    border: 1px solid #555;
    padding: 5px 8px;
    text-align: center;
  }
  thead th {
    font-weight: 700;
  }
  .nowrap {
    white-space: nowrap;
    text-align: left;
  }
  .sunday {
    color: #c62828;
    font-weight: 700;
  }
  .full {
    font-weight: 800;
  }
  .nn {
    background: #f4cccc;
  }
  .unk {
    background: #fff4ce;
  }
  .chg {
    background: #dbeeff;
  }
  .cancelled td {
    text-decoration: line-through;
    color: #777;
  }
  .legend {
    margin: 8px 0 0;
    font-size: 12px;
  }
  .rules {
    margin-top: 14px;
    font-size: 12px;
  }
  .rules ol {
    margin: 4px 0 0;
    padding-left: 18px;
  }
</style>
