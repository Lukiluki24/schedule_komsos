<script lang="ts">
  import { auth, changePassword, isAdmin, signOut } from '../lib/stores/session.svelte';
  import { href } from '../lib/router.svelte';
  import { adminNav } from '../lib/nav';
  import Avatar from '../lib/components/Avatar.svelte';
  import Icon from '../lib/components/Icon.svelte';

  let pw1 = $state('');
  let pw2 = $state('');
  let busy = $state(false);
  let message = $state<{ ok: boolean; text: string } | null>(null);

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (pw1.length < 6) return (message = { ok: false, text: 'Password minimal 6 karakter.' });
    if (pw1 !== pw2) return (message = { ok: false, text: 'Konfirmasi password tidak sama.' });
    busy = true;
    const err = await changePassword(pw1);
    busy = false;
    message = err ? { ok: false, text: err } : { ok: true, text: 'Password berhasil diganti.' };
    if (!err) pw1 = pw2 = '';
  }
</script>

{#if auth.profile}
  <header class="page-head me">
    <Avatar id={auth.profile.id} name={auth.profile.display_name} size={64} ring="var(--accent)" />
    <div>
      <h1>{auth.profile.display_name}</h1>
      <p>@{auth.profile.username} · {auth.profile.role === 'admin' ? 'Admin' : 'Anggota'}</p>
    </div>
  </header>
{/if}

<div class="cols">
  {#if isAdmin()}
    <!-- Di HP menu admin tidak ada di bottom nav, jadi ditaruh di sini. -->
    <section class="card admin">
      <h2>Menu admin</h2>
      <ul>
        {#each adminNav as item (item.path)}
          <li><a href={href(item.path)}><Icon name={item.icon} />{item.label}<Icon name="chevR" size={18} /></a></li>
        {/each}
      </ul>
    </section>
  {/if}

  <section class="card">
    <h2>Ganti password</h2>
    {#if auth.profile?.uses_default_password}
      <p class="banner"><Icon name="lock" /><span>Kamu masih memakai password awal. Ganti agar akunmu aman.</span></p>
    {/if}
    <form onsubmit={submit}>
      <div class="field">
        <label for="pw1">Password baru</label>
        <input id="pw1" type="password" bind:value={pw1} autocomplete="new-password" />
      </div>
      <div class="field">
        <label for="pw2">Ulangi password baru</label>
        <input id="pw2" type="password" bind:value={pw2} autocomplete="new-password" />
      </div>
      {#if message}
        <p class={message.ok ? 'ok' : 'error'} role="status">{message.text}</p>
      {/if}
      <button class="btn btn-primary" disabled={busy}>Simpan password</button>
    </form>
  </section>
</div>

<button class="btn logout" onclick={() => signOut()}><Icon name="logout" />Keluar</button>

<style>
  .me {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .me h1 {
    margin: 0;
    font-size: 1.5rem;
  }
  .me p {
    margin: 2px 0 0;
    color: var(--header-soft);
    font-weight: 600;
  }
  .cols {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    align-items: start;
  }
  h2 {
    font-size: 1.05rem;
  }
  .admin ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .admin a {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    padding: 0 12px;
    border-radius: 14px;
    background: var(--bg);
    color: var(--text);
    text-decoration: none;
  }
  .admin a :global(svg:last-child) {
    margin-left: auto;
    color: var(--muted);
  }
  .ok {
    color: var(--primary);
    font-weight: 700;
  }
  .logout {
    margin-top: 16px;
    border: 1px solid var(--border);
    color: var(--danger);
  }
</style>
