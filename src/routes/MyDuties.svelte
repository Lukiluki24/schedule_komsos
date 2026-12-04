<script lang="ts">
  import Placeholder from '../lib/components/Placeholder.svelte';
  import { auth } from '../lib/stores/session.svelte';
  import { href } from '../lib/router.svelte';
</script>

<Placeholder title="Tugas Saya" milestone="Milestone 2">
  <p>Halo, <strong>{auth.profile?.display_name}</strong>.</p>
  {#if auth.profile?.uses_default_password}
    <p class="banner">
      Kamu masih memakai password awal. <a href={href('/profil')}>Ganti password</a> agar akunmu aman.
    </p>
  {/if}
</Placeholder>
