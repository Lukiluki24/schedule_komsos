<script lang="ts">
  import { signIn } from '../lib/stores/session.svelte';
  import { isConfigured } from '../lib/supabase';
  import { navigate } from '../lib/router.svelte';

  let username = $state('');
  let password = $state('');
  let showPassword = $state(false);
  let busy = $state(false);
  let error = $state<string | null>(null);

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      error = 'Isi username dan password.';
      return;
    }
    busy = true;
    error = await signIn(username, password);
    busy = false;
    if (!error) navigate('/', true);
  }
</script>

<main class="wrap">
  <form class="card" onsubmit={submit} novalidate>
    <h1>Jadwal Komsos</h1>
    <p class="muted">Masuk dengan username dari admin.</p>

    {#if !isConfigured}
      <p class="banner">
        App belum terhubung ke Supabase: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi saat build
        (lokal: .env.local; Cloudflare: variabel build).
      </p>
    {/if}

    <div class="field">
      <label for="username">Username</label>
      <input
        id="username"
        bind:value={username}
        autocomplete="username"
        autocapitalize="none"
        spellcheck="false"
        placeholder="mis. MasDenny"
      />
    </div>

    <div class="field">
      <label for="password">Password</label>
      <div class="pw">
        <input
          id="password"
          type={showPassword ? 'text' : 'password'}
          bind:value={password}
          autocomplete="current-password"
        />
        <button
          type="button"
          class="btn"
          onclick={() => (showPassword = !showPassword)}
          aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
          aria-pressed={showPassword}
        >
          {showPassword ? 'Sembunyikan' : 'Lihat'}
        </button>
      </div>
    </div>

    {#if error}
      <p class="error" role="alert">{error}</p>
    {/if}

    <button class="btn btn-primary full" type="submit" disabled={busy}>
      {busy ? 'Memproses…' : 'Masuk'}
    </button>
    <p class="muted small">Lupa password? Minta admin untuk mereset.</p>
  </form>
</main>

<style>
  .wrap {
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 1rem;
  }
  form {
    width: 100%;
    max-width: 380px;
  }
  .pw {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.5rem;
  }
  .full {
    width: 100%;
  }
  .small {
    font-size: 0.875rem;
    margin-bottom: 0;
  }
</style>
