<script lang="ts">
  import type { Position, ScheduleEvent } from '../schedule/types';
  import { cellFor } from '../schedule/model';
  import { groupByWeek } from '../format/weeks';
  import { HARI, formatJam, formatRange, wib, BULAN_PENDEK } from '../format/date';
  import { ref } from '../stores/reference.svelte';
  import SlotNames from './SlotNames.svelte';
  import Avatar from './Avatar.svelte';

  let { events, positions, myId }: { events: ScheduleEvent[]; positions: Position[]; myId: string } = $props();

  const weeks = $derived(
    groupByWeek(events).map((w) => ({
      ...w,
      range: formatRange(w.items[0].starts_at, w.items[w.items.length - 1].starts_at),
    })),
  );
  const active = $derived((ref.data?.members ?? []).filter((m) => m.is_active));
  const stack = $derived(active.slice(0, 5));

  const isMine = (e: ScheduleEvent) =>
    e.is_full_team || e.event_slots.some((s) => s.assignments.some((a) => a.profile_id === myId));
  const cols = $derived(`grid-template-columns: 132px 64px repeat(${positions.length}, minmax(150px, 1fr)) minmax(120px, 0.8fr)`);
</script>

{#snippet fullTeam()}
  <span class="full-label">FULL TIM KOMSOS</span>
  <span class="stack" aria-label="{active.length} anggota aktif">
    {#each stack as m (m.id)}
      <Avatar id={m.id} name={m.display_name} size={26} ring="var(--full-bg)" />
    {/each}
    {#if active.length > stack.length}<span class="more">+{active.length - stack.length}</span>{/if}
  </span>
{/snippet}

<!-- Desktop / tablet: tabel -->
<section class="card table-card" aria-label="Tabel jadwal">
  <div class="scroll">
    <div class="grid" role="table" aria-label="Jadwal tugas">
      <div class="row head" role="row" style={cols}>
        <span role="columnheader">Tanggal</span>
        <span role="columnheader">Jam</span>
        {#each positions as p (p.id)}
          <span role="columnheader" class="pos-head pos-{p.code}">● {p.name}</span>
        {/each}
        <span role="columnheader">Ket.</span>
      </div>

      {#each weeks as w (w.index)}
        <div class="band" style="background: var(--week-tint-{w.index % 4})" role="row">
          <span class="week-pill" style="background: var(--week-{w.index % 4})" role="rowheader">{w.label}</span>
          <span class="range">{w.range}</span>
        </div>
        {#each w.items as e (e.id)}
          {@const p = wib(e.starts_at)}
          <div class="row" class:cancelled={e.is_cancelled} role="row" style={cols}>
            <span class="date" class:sunday={p.weekday === 0} role="cell">
              <span class="dow">{HARI[p.weekday]}</span>
              <span class="dd">{p.day} {BULAN_PENDEK[p.month - 1]}</span>
            </span>
            <span class="time" role="cell">{formatJam(e.starts_at)}</span>
            {#if e.is_full_team}
              <span class="full" role="cell" style="grid-column: span {positions.length}">{@render fullTeam()}</span>
            {:else}
              {#each positions as pos (pos.id)}
                {@const cell = cellFor(e, pos.id)}
                <span class="cell" class:nn-cell={cell.kind === 'not_needed'} style="background: var(--{pos.code}-tint)" role="cell">
                  <SlotNames {cell} {myId} />
                </span>
              {/each}
            {/if}
            <span class="note" role="cell">
              {#if e.is_cancelled}<strong>Dibatalkan</strong>{/if}
              {e.kind !== 'misa_rutin' ? e.title : ''}{e.notes ? ` ${e.notes}` : ''}{!e.notes && e.kind === 'misa_rutin' && !e.is_cancelled ? '-' : ''}
            </span>
          </div>
        {/each}
      {/each}
    </div>
  </div>
</section>

<!-- HP: kartu per event -->
<div class="cards">
  {#each weeks as w (w.index)}
    <div class="week-head">
      <span class="week-pill" style="background: var(--week-{w.index % 4})">{w.label}</span>
      <span class="range">{w.range}</span>
      <span class="line"></span>
    </div>
    {#each w.items as e (e.id)}
      {@const p = wib(e.starts_at)}
      <article class="ev" class:full-card={e.is_full_team} class:mine={isMine(e)} class:cancelled={e.is_cancelled}>
        <span class="ev-date" class:sunday={p.weekday === 0}>
          <span class="dow">{HARI[p.weekday].slice(0, 3).toUpperCase()}</span>
          <span class="big">{p.day}</span>
          <span class="t">{formatJam(e.starts_at)}</span>
        </span>
        <div class="ev-body">
          <span class="ev-title">{e.title}{e.is_cancelled ? ' · Dibatalkan' : ''}</span>
          {#if e.is_full_team}
            <div class="full-row">{@render fullTeam()}</div>
          {:else}
            {#each positions as pos (pos.id)}
              {@const cell = cellFor(e, pos.id)}
              {#if cell.kind !== 'not_needed'}
                <div class="pos-row">
                  <span class="pos-tag pos-{pos.code}">{pos.short_name}</span>
                  <span class="people"><SlotNames {cell} {myId} compact /></span>
                </div>
              {/if}
            {/each}
            {#if positions.some((pos) => cellFor(e, pos.id).kind === 'not_needed')}
              <span class="nn-note">
                {positions.filter((pos) => cellFor(e, pos.id).kind === 'not_needed').map((pos) => pos.short_name).join(' & ')} tidak diperlukan
              </span>
            {/if}
          {/if}
          {#if e.notes}<span class="nn-note">{e.notes}</span>{/if}
        </div>
      </article>
    {/each}
  {/each}
</div>

<style>
  .sunday {
    background: var(--sun-bg) !important;
    color: var(--sun-fg) !important;
  }
  .cancelled {
    opacity: 0.55;
  }

  /* ---------- tabel ---------- */
  .table-card {
    display: none;
    padding: 14px;
  }
  .scroll {
    overflow-x: auto;
  }
  .grid {
    min-width: 820px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .row {
    display: grid;
    gap: 6px;
    align-items: stretch;
  }
  .head {
    align-items: center;
    font-size: 0.8rem;
    font-weight: 800;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.02em;
  }
  .head > span {
    padding: 8px;
  }
  .head .pos-head {
    padding: 9px 12px;
    border-radius: 12px;
    text-transform: none;
    letter-spacing: 0;
    font-size: 0.85rem;
  }
  .band {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 8px;
    padding: 6px;
    border-radius: 14px;
  }
  .week-pill {
    padding: 5px 12px;
    border-radius: 999px;
    color: var(--week-text);
    font-size: 0.8rem;
    font-weight: 800;
  }
  .range {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--muted);
  }
  .date {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 6px 10px;
    border-radius: 14px;
    background: var(--date-bg);
    color: var(--date-fg);
  }
  .dow {
    font-size: 0.8rem;
    font-weight: 800;
  }
  .dd {
    font-size: 0.95rem;
    font-weight: 800;
  }
  .time {
    display: flex;
    align-items: center;
    padding: 0 6px;
    font-weight: 700;
  }
  .cell {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    min-height: 48px;
    padding: 6px 8px;
    border-radius: 14px;
  }
  .nn-cell {
    justify-content: center;
    background: repeating-linear-gradient(135deg, var(--nn-a) 0 6px, var(--nn-b) 6px 12px) !important;
  }
  .full {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 10px;
    border-radius: 14px;
    background: var(--full-bg);
    color: var(--full-fg);
  }
  .full-label {
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  .stack {
    display: inline-flex;
    align-items: center;
  }
  .stack :global(.avatar + .avatar) {
    margin-left: -6px;
  }
  .more {
    margin-left: -6px;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: var(--surface-2);
    color: var(--text);
    font-size: 0.65rem;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .note {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0 6px;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--muted);
  }

  /* ---------- kartu HP (ringkas) ---------- */
  .cards {
    display: grid;
    gap: 8px;
  }
  .cards .week-pill {
    padding: 3px 10px;
    font-size: 0.72rem;
  }
  .cards .range {
    font-size: 0.75rem;
  }
  .week-head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
  }
  .line {
    flex: 1;
    height: 2px;
    border-radius: 2px;
    background: var(--border);
  }
  .ev {
    display: flex;
    gap: 10px;
    padding: 10px;
    border-radius: 16px;
    background: var(--surface);
    border: 1px solid var(--border);
  }
  .ev.mine {
    border-color: var(--accent-strong);
  }
  .ev.full-card {
    background: var(--full-bg);
    color: var(--full-fg);
    border-color: transparent;
  }
  .ev-date {
    width: 44px;
    flex-shrink: 0;
    border-radius: 12px;
    padding: 6px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    align-self: flex-start;
    background: var(--date-bg);
    color: var(--date-fg);
  }
  .full-card .ev-date {
    background: rgba(255, 255, 255, 0.16);
    color: inherit;
  }
  .ev-date .dow {
    font-size: 0.65rem;
  }
  .big {
    font-size: 1.1rem;
    font-weight: 800;
    line-height: 1;
  }
  .t {
    font-size: 0.68rem;
    font-weight: 700;
  }
  .ev-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .ev-title {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--muted);
  }
  .full-card .ev-title {
    color: inherit;
    opacity: 0.85;
  }
  .full-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }
  .pos-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .pos-tag {
    width: 50px;
    flex-shrink: 0;
    text-align: center;
    padding: 3px 0;
    border-radius: 7px;
    font-size: 0.66rem;
    font-weight: 800;
  }
  .people {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    min-width: 0;
  }
  .full-row .full-label {
    font-size: 0.85rem;
  }
  .nn-note {
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--muted);
  }

  @media (min-width: 720px) {
    .table-card {
      display: block;
    }
    .cards {
      display: none;
    }
  }
</style>
