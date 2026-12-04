<script lang="ts">
  import { signIn } from '../lib/stores/session.svelte';
  import { isConfigured } from '../lib/supabase';
  import { navigate } from '../lib/router.svelte';
  import Icon from '../lib/components/Icon.svelte';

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

<main class="login">
  <section class="intro">
    <span class="logo"><Icon name="logo" size={34} stroke={2.2} /></span>
    <h1>Jadwal<br />Komsos</h1>
    <p>Lihat tugasmu, tukar jadwal, semua di satu tempat.</p>
  </section>

  <form class="sheet" onsubmit={submit} novalidate>
    <h2>Masuk</h2>
    <p class="muted">Pakai username dari admin.</p>

    {#if !isConfigured}
      <p class="banner">
        App belum terhubung ke Supabase: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi saat build
        (lokal: .env.local; Cloudflare: variabel build).
      </p>
    {/if}

    <div class="field">
      <label for="username">Username</label>
      <div class="input-wrap">
        <Icon name="user" />
        <input
          id="username"
          bind:value={username}
          autocomplete="username"
          autocapitalize="none"
          spellcheck="false"
          placeholder="mis. MasDenny"
        />
      </div>
    </div>

    <div class="field">
      <label for="password">Password</label>
      <div class="input-wrap">
        <Icon name="lock" />
        <input
          id="password"
          type={showPassword ? 'text' : 'password'}
          bind:value={password}
          autocomplete="current-password"
        />
        <button
          type="button"
          class="eye"
          onclick={() => (showPassword = !showPassword)}
          aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
          aria-pressed={showPassword}
        >
          <Icon name="eye" />
        </button>
      </div>
    </div>

    {#if error}
      <p class="error" role="alert">{error}</p>
    {/if}

    <button class="btn btn-primary submit" type="submit" disabled={busy}>
      {busy ? 'Memproses…' : 'Masuk'}
    </button>
    <p class="muted small">Lupa password? Minta admin untuk mereset.</p>
  </form>
</main>

<style>
  .login {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    background: var(--header-bg);
  }
  .intro {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 14px;
    padding: 48px 28px 32px;
    color: var(--header-text);
  }
  .logo {
    width: 64px;
    height: 64px;
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--accent);
    color: var(--accent-text);
  }
  h1 {
    margin: 0;
    font-size: 2.2rem;
    line-height: 1.05;
  }
  .intro p {
    margin: 0;
    max-width: 280px;
    color: var(--header-soft);
    font-size: 1rem;
  }
  .sheet {
    background: var(--surface);
    border-radius: 32px 32px 0 0;
    padding: 28px 24px calc(32px + env(safe-area-inset-bottom));
  }
  .sheet h2 {
    margin: 0;
    font-size: 1.4rem;
  }
  .sheet > .muted {
    margin: 4px 0 20px;
  }
  .input-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 0 6px 0 14px;
    border-radius: 16px;
    border: 2px solid var(--border);
    background: var(--bg);
    color: var(--muted);
  }
  .input-wrap:focus-within {
    border-color: var(--primary);
    color: var(--primary);
  }
  .input-wrap input {
    flex: 1;
    min-width: 0;
    min-height: 48px;
    border: 0;
    padding: 0;
    background: transparent;
    color: var(--text);
    font-size: 1rem;
    outline: none;
  }
  .eye {
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: var(--muted);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .submit {
    width: 100%;
    min-height: 54px;
    font-size: 1rem;
    margin-top: 4px;
  }
  .small {
    text-align: center;
    font-size: 0.85rem;
    margin: 14px 0 0;
  }

  @media (min-width: 900px) {
    .login {
      flex-direction: row;
      align-items: stretch;
    }
    .intro {
      justify-content: center;
      padding: 64px;
    }
    h1 {
      font-size: 3rem;
    }
    .sheet {
      width: 460px;
      border-radius: 32px 0 0 32px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 48px;
    }
  }
</style>
