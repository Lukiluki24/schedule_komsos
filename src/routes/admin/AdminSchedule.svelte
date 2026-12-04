<script lang="ts">
  import Placeholder from '../../lib/components/Placeholder.svelte';
  let { params }: { params: Record<string, string> } = $props();
</script>

<Placeholder title="Susun Jadwal {params.bulan}/{params.tahun}" milestone="Milestone 3" />
