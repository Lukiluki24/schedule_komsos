<script lang="ts">
  import type { Position, ScheduleEvent } from '../schedule/types';
  import { cellFor } from '../schedule/model';
  import { groupByWeek } from '../format/weeks';
  import { formatJam, formatTanggalPendek, isSunday } from '../format/date';
  import SlotNames from './SlotNames.svelte';

  let { events, positions, myId }: { events: ScheduleEvent[]; positions: Position[]; myId: string } = $props();

  const weeks = $derived(groupByWeek(events));
  const isMine = (e: ScheduleEvent) =>
    e.is_full_team || e.event_slots.some((s) => s.assignments.some((a) => a.profile_id === myId));
</script>

<!-- Desktop: tabel seperti spreadsheet -->
<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th scope="col">Tanggal/Hari</th>
        <th scope="col">Jam</th>
        {#each positions as p (p.id)}
          <th scope="col" style="background: var(--pos-{p.code}, {p.color})">{p.name}</th>
        {/each}
        <th scope="col">Ket.</th>
      </tr>
    </thead>
    {#each weeks as w (w.index)}
      <tbody>
        <tr class="week" style="background: var(--week-{w.index % 4})">
          <th colspan={positions.length + 3} scope="colgroup">{w.label}</th>
        </tr>
        {#each w.items as e (e.id)}
          <tr class:cancelled={e.is_cancelled}>
            <td class="date" class:sunday={isSunday(e.starts_at)}>
              {formatTanggalPendek(e.starts_at)}
              {#if e.kind !== 'misa_rutin'}<div class="title">{e.title}</div>{/if}
            </td>
            <td>{formatJam(e.starts_at)}</td>
            {#if e.is_full_team}
              <td colspan={positions.length} class="full">FULL TIM KOMSOS</td>
            {:else}
              {#each positions as p (p.id)}
                {@const cell = cellFor(e, p.id)}
                <td class:not-needed={cell.kind === 'not_needed'}>
                  <SlotNames {cell} {myId} />
                </td>
              {/each}
            {/if}
            <td class="notes">
              {#if e.is_cancelled}<strong>Dibatalkan</strong>{/if}
              {e.notes ?? (e.is_cancelled ? '' : '-')}
            </td>
          </tr>
        {/each}
      </tbody>
    {/each}
  </table>
</div>

<!-- HP: kartu per event -->
<div class="cards">
  {#each weeks as w (w.index)}
    <h3 class="week-title" style="background: var(--week-{w.index % 4})">{w.label}</h3>
    {#each w.items as e (e.id)}
      <article class="card ev" class:cancelled={e.is_cancelled} class:mine={isMine(e)}>
        <header>
          <span class:sunday={isSunday(e.starts_at)}>{formatTanggalPendek(e.starts_at)}</span>
          <span class="muted">{formatJam(e.starts_at)} · {e.title}</span>
          {#if e.is_cancelled}<strong>Dibatalkan</strong>{/if}
        </header>
        {#if e.is_full_team}
          <p class="full">FULL TIM KOMSOS</p>
        {:else}
          <dl>
            {#each positions as p (p.id)}
              {@const cell = cellFor(e, p.id)}
              {#if cell.kind !== 'not_needed'}
                <dt><span class="dot" style="background: var(--pos-{p.code}, {p.color})"></span>{p.short_name}</dt>
                <dd><SlotNames {cell} {myId} /></dd>
              {/if}
            {/each}
          </dl>
        {/if}
        {#if e.notes}<p class="muted note">{e.notes}</p>{/if}
      </article>
    {/each}
  {/each}
</div>

<style>
  .sunday {
    color: var(--sunday);
    font-weight: 600;
  }
  .cancelled {
    opacity: 0.6;
  }
  .cancelled :global(td:not(.notes)),
  .cancelled header span {
    text-decoration: line-through;
  }

  /* Tabel */
  .table-wrap {
    display: none;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    background: var(--surface);
    font-size: 0.95rem;
  }
  th,
  td {
    border: 1px solid var(--border);
    padding: 0.45rem 0.6rem;
    text-align: left;
    vertical-align: top;
  }
  thead th {
    font-weight: 700;
  }
  .week th {
    text-align: center;
    font-weight: 700;
  }
  .date {
    white-space: nowrap;
  }
  .title {
    font-size: 0.8rem;
    color: var(--muted);
    white-space: normal;
  }
  .full {
    text-align: center;
    font-weight: 700;
    letter-spacing: 0.03em;
  }
  .not-needed {
    background: var(--not-needed-bg);
    text-align: center;
  }
  .notes {
    color: var(--muted);
  }

  /* Kartu */
  .cards {
    display: grid;
    gap: 0.6rem;
  }
  .week-title {
    margin: 0.75rem 0 0;
    padding: 0.35rem 0.75rem;
    border-radius: var(--radius);
    font-size: 0.95rem;
  }
  .ev header {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.75rem;
    align-items: baseline;
    margin-bottom: 0.5rem;
    font-weight: 600;
  }
  .ev.mine {
    border-left: 4px solid var(--primary);
  }
  .ev dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.3rem 0.75rem;
    margin: 0;
  }
  .ev dt {
    color: var(--muted);
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
  .ev dd {
    margin: 0;
  }
  .ev .full {
    margin: 0;
    text-align: left;
  }
  .dot {
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 50%;
    display: inline-block;
    border: 1px solid var(--border);
  }
  .note {
    margin: 0.5rem 0 0;
    font-size: 0.9rem;
  }

  @media (min-width: 640px) {
    .table-wrap {
      display: block;
    }
    .cards {
      display: none;
    }
  }
</style>
