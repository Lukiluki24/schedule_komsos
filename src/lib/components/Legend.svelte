<script lang="ts"></script>

<ul class="legend" aria-label="Keterangan">
  <li><span class="changed">Nama ⇄</span> berubah dari jadwal awal</li>
  <li><span class="unknown">(?)</span> belum terisi</li>
  <li><span class="nn">—</span> pos tidak diperlukan</li>
  <li><span class="me">Nama</span> tugasmu</li>
</ul>

<style>
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1rem;
    list-style: none;
    padding: 0;
    margin: 0.75rem 0;
    font-size: 0.875rem;
    color: var(--muted);
  }
  .nn {
    background: var(--not-needed-bg);
    color: var(--text);
    padding: 0 0.4rem;
    border-radius: 4px;
  }
</style>
