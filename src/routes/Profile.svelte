<script lang="ts">
  import { auth, changePassword, isAdmin, signOut } from '../lib/stores/session.svelte';
  import { href } from '../lib/router.svelte';
  import { adminNav } from '../lib/nav';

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

<h1>Profil</h1>

<section class="card">
  <dl>
    <dt>Nama</dt>
    <dd>{auth.profile?.display_name}</dd>
    <dt>Username</dt>
    <dd>{auth.profile?.username}</dd>
    <dt>Peran</dt>
    <dd>{auth.profile?.role === 'admin' ? 'Admin' : 'Anggota'}</dd>
  </dl>
</section>

{#if isAdmin()}
  <!-- Di HP menu admin tidak ada di bottom nav, jadi ditaruh di sini. -->
  <section class="card admin">
    <h2>Menu admin</h2>
    <ul>
      {#each adminNav as item (item.path)}
        <li><a href={href(item.path)}>{item.label}</a></li>
      {/each}
    </ul>
  </section>
{/if}

<section class="card">
  <h2>Ganti password</h2>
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
      <p class={message.ok ? 'muted' : 'error'} role="status">{message.text}</p>
    {/if}
    <button class="btn btn-primary" disabled={busy}>Simpan password</button>
  </form>
</section>

<button class="btn" onclick={() => signOut()}>Keluar</button>

<style>
  section {
    margin-bottom: 1rem;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.25rem 1rem;
    margin: 0;
  }
  dt {
    color: var(--muted);
  }
  dd {
    margin: 0;
  }
  .admin ul {
    margin: 0;
    padding-left: 1.25rem;
  }
  .admin li {
    min-height: 44px;
    display: list-item;
    line-height: 44px;
  }
</style>
