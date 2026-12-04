<script lang="ts">
  import type { Component } from 'svelte';
  import { auth, isAdmin } from './lib/stores/session.svelte';
  import { match, navigate, route, type Params } from './lib/router.svelte';
  import Nav from './lib/components/Nav.svelte';
  import Login from './routes/Login.svelte';
  import MyDuties from './routes/MyDuties.svelte';
  import Schedule from './routes/Schedule.svelte';
  import History from './routes/History.svelte';
  import Availability from './routes/Availability.svelte';
  import Profile from './routes/Profile.svelte';
  import NotFound from './routes/NotFound.svelte';

  type Loader = () => Promise<{ default: Component<any> }>;
  interface Route {
    pattern: string;
    component?: Component<any>;
    /** halaman admin dimuat lazy agar tidak masuk bundle awal */
    load?: Loader;
    admin?: boolean;
  }

  const routes: Route[] = [
    { pattern: '/', component: MyDuties },
    { pattern: '/jadwal/:tahun/:bulan', component: Schedule },
    { pattern: '/riwayat/:tahun/:bulan', component: History },
    { pattern: '/ketersediaan', component: Availability },
    { pattern: '/profil', component: Profile },
    { pattern: '/admin/jadwal/:tahun/:bulan', admin: true, load: () => import('./routes/admin/AdminSchedule.svelte') },
    { pattern: '/admin/anggota', admin: true, load: () => import('./routes/admin/Members.svelte') },
    { pattern: '/admin/pengaturan', admin: true, load: () => import('./routes/admin/Settings.svelte') },
  ];

  const resolved = $derived.by(() => {
    for (const r of routes) {
      const params = match(r.pattern, route.path);
      if (params) return { route: r, params };
    }
    return { route: { pattern: '*', component: NotFound } as Route, params: {} as Params };
  });

  // Redirect: belum login -> /login; sudah login di /login -> /
  $effect(() => {
    if (!auth.ready) return;
    const loggedIn = Boolean(auth.session && auth.profile);
    if (!loggedIn && route.path !== '/login') navigate('/login', true);
    else if (loggedIn && route.path === '/login') navigate('/', true);
  });

  const lazyCache = new Map<Loader, Promise<{ default: Component<any> }>>();
  function lazy(load: Loader) {
    if (!lazyCache.has(load)) lazyCache.set(load, load());
    return lazyCache.get(load)!;
  }
</script>

{#if !auth.ready}
  <p class="loading muted" role="status">Memuat…</p>
{:else if route.path === '/login' || !auth.session || !auth.profile}
  <Login />
{:else}
  <Nav />
  <main class="content">
    {#if resolved.route.admin && !isAdmin()}
      <h1>Khusus admin</h1>
      <p class="muted">Halaman ini hanya untuk admin.</p>
    {:else if resolved.route.load}
      {#await lazy(resolved.route.load)}
        <p class="muted" role="status">Memuat…</p>
      {:then mod}
        <mod.default params={resolved.params} />
      {:catch}
        <p class="error">Gagal memuat halaman. Periksa koneksi lalu muat ulang.</p>
      {/await}
    {:else if resolved.route.component}
      <resolved.route.component params={resolved.params} />
    {/if}
  </main>
{/if}

<style>
  .loading {
    padding: 2rem 1rem;
    text-align: center;
  }
  .content {
    padding: 1rem 1rem calc(var(--nav-h) + 1.5rem);
    max-width: 1100px;
  }
  @media (min-width: 900px) {
    .content {
      margin-left: var(--sidebar-w);
      padding: 1.5rem 2rem;
    }
  }
</style>
