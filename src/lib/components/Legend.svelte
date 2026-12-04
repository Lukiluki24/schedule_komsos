<script lang="ts"></script>

<ul class="legend" aria-label="Keterangan">
  <li><span class="k changed">Nama ⇄</span> berubah dari jadwal awal</li>
  <li><span class="k unknown">(?)</span> belum terisi</li>
  <li><span class="k nn">—</span> tidak diperlukan</li>
  <li><span class="k mine">Nama</span> tugasmu</li>
</ul>

<style>
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    list-style: none;
    padding: 0;
    margin: 14px 0;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--muted);
  }
  li {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .k {
    padding: 2px 9px;
    border-radius: 999px;
    font-weight: 800;
    color: var(--text);
  }
  .changed {
    background: var(--changed-bg);
    color: var(--changed-text);
    box-shadow: inset 0 0 0 2px var(--changed-ring);
  }
  .unknown {
    background: var(--unknown-bg);
    color: var(--unknown-text);
    border: 2px dashed var(--unknown-border);
  }
  .nn {
    border-radius: 8px;
    background: repeating-linear-gradient(135deg, var(--nn-a) 0 6px, var(--nn-b) 6px 12px);
  }
  .mine {
    background: var(--surface-2);
    box-shadow: inset 0 0 0 2px var(--accent-strong);
  }
</style>
