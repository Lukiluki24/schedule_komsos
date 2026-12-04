<script lang="ts"></script>

<details class="legend-box">
  <summary>Keterangan warna</summary>
  <ul class="legend">
    <li><span class="k changed">Nama ⇄</span> berubah dari jadwal awal</li>
    <li><span class="k unknown">(?)</span> belum terisi</li>
    <li><span class="k nn">—</span> tidak diperlukan</li>
    <li><span class="k mine">Nama</span> tugasmu</li>
  </ul>
</details>

<style>
  .legend-box {
    margin-top: 14px;
    font-size: 0.8rem;
    color: var(--muted);
  }
  summary {
    cursor: pointer;
    font-weight: 700;
    min-height: 36px;
    display: flex;
    align-items: center;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    list-style: none;
    padding: 4px 0 0;
    margin: 0;
    font-weight: 600;
  }
  li {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .k {
    padding: 1px 8px;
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
