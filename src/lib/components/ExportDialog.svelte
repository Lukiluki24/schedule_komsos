<script lang="ts">
  import { onMount } from 'svelte';
  import type { Position, ScheduleMonth } from '../schedule/types';
  import { buildWhatsAppText } from '../format/whatsapp';
  import { BULAN } from '../format/date';
  import { nameOf } from '../stores/reference.svelte';
  import ExportSheet from './ExportSheet.svelte';

  let { month, positions, rulesText, onclose }: {
    month: ScheduleMonth;
    positions: Position[];
    rulesText: string;
    onclose: () => void;
  } = $props();

  let dialog: HTMLDialogElement;
  let sheet = $state<HTMLElement>();
  let tab = $state<'text' | 'image'>('text');
  let status = $state('');
  let busy = $state(false);

  const text = $derived(buildWhatsAppText({ year: month.year, month: month.month, events: month.events, positions, nameOf }));
  const filename = $derived(`jadwal-komsos-${BULAN[month.month - 1].toLowerCase()}-${month.year}`);
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;

  onMount(() => dialog.showModal());

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      status = 'Teks disalin. Tempel di grup WhatsApp.';
    } catch {
      const ta = dialog.querySelector('textarea')!;
      ta.select();
      status = document.execCommand('copy') ? 'Teks disalin.' : 'Gagal menyalin. Salin manual dari kotak teks.';
    }
  }

  async function share() {
    try {
      await navigator.share({ text });
    } catch {
      /* dibatalkan pengguna */
    }
  }

  async function download(kind: 'png' | 'pdf') {
    if (!sheet) return;
    busy = true;
    status = 'Menyiapkan file…';
    try {
      const mod = await import('../export/image');
      await (kind === 'png' ? mod.exportPng(sheet, filename) : mod.exportPdf(sheet, filename));
      status = `File ${kind.toUpperCase()} diunduh.`;
    } catch (e) {
      console.error(e);
      status = 'Gagal membuat file. Coba lagi.';
    } finally {
      busy = false;
    }
  }
</script>

<dialog bind:this={dialog} onclose={onclose} aria-labelledby="export-title">
  <header>
    <h2 id="export-title">Ekspor jadwal {BULAN[month.month - 1]} {month.year}</h2>
    <button class="btn close" type="button" onclick={() => dialog.close()} aria-label="Tutup">✕</button>
  </header>

  <div class="tabs" role="tablist">
    <button role="tab" type="button" aria-selected={tab === 'text'} onclick={() => ((tab = 'text'), (status = ''))}>Teks WhatsApp</button>
    <button role="tab" type="button" aria-selected={tab === 'image'} onclick={() => ((tab = 'image'), (status = ''))}>Gambar / PDF</button>
  </div>

  {#if tab === 'text'}
    <textarea readonly rows="14" aria-label="Pratinjau teks WhatsApp" value={text}></textarea>
    <div class="actions">
      <button class="btn btn-primary" type="button" onclick={copy}>Salin</button>
      {#if canShare}<button class="btn" type="button" onclick={share}>Bagikan</button>{/if}
    </div>
  {:else}
    <div class="preview" aria-label="Pratinjau tabel">
      <ExportSheet {month} {positions} {rulesText} bind:el={sheet} />
    </div>
    <div class="actions">
      <button class="btn btn-primary" type="button" disabled={busy} onclick={() => download('png')}>Unduh PNG</button>
      <button class="btn" type="button" disabled={busy} onclick={() => download('pdf')}>Unduh PDF</button>
    </div>
  {/if}

  <p class="status muted" role="status">{status}</p>
</dialog>

<style>
  dialog {
    width: min(960px, calc(100vw - 1rem));
    max-height: calc(100dvh - 1rem);
    padding: 1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow);
  }
  dialog::backdrop {
    background: rgb(0 0 0 / 0.5);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }
  h2 {
    margin: 0;
    font-size: 1.1rem;
  }
  .close {
    width: 44px;
    padding: 0;
  }
  .tabs {
    display: flex;
    gap: 4px;
    margin: 0.9rem 0;
    padding: 4px;
    border-radius: 16px;
    background: var(--bg);
  }
  .tabs button {
    flex: 1;
    min-height: 42px;
    padding: 0 1rem;
    border: 0;
    border-radius: 12px;
    background: none;
    color: var(--muted);
    font-weight: 700;
    cursor: pointer;
  }
  .tabs button[aria-selected='true'] {
    background: var(--primary);
    color: var(--primary-text);
  }
  .actions .btn:not(.btn-primary),
  .close {
    border: 1px solid var(--border);
  }
  textarea {
    width: 100%;
    padding: 0.75rem;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--bg);
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.9rem;
    resize: vertical;
  }
  .preview {
    overflow: auto;
    max-height: 55dvh;
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }
  .status {
    min-height: 1.5em;
    margin: 0.5rem 0 0;
  }
</style>
