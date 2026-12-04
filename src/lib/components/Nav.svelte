<script lang="ts">
  import { route, href } from '../router.svelte';
  import { adminNav, isActive, memberNav } from '../nav';
  import { auth, isAdmin } from '../stores/session.svelte';
  import Icon from './Icon.svelte';
  import Avatar from './Avatar.svelte';

  // Profil sudah ada di sidebar bawah, jadi menu sidebar tanpa Profil.
  const sideItems = memberNav.filter((i) => i.path !== '/profil');
</script>

<!-- Desktop: sidebar matcha. HP: bottom nav (menu admin ada di halaman Profil). -->
<aside class="sidebar">
  <a class="brand" href={href('/')}>
    <span class="logo"><Icon name="logo" size={22} stroke={2.2} /></span>
    <span>Jadwal<br />Komsos</span>
  </a>

  <nav aria-label="Menu utama">
    <ul>
      {#each sideItems as item (item.path)}
        <li>
          <a href={href(item.path)} aria-current={isActive(item, route.path) ? 'page' : undefined}>
            <Icon name={item.icon} />{item.label}
          </a>
        </li>
      {/each}
    </ul>
    {#if isAdmin()}
      <p class="group">ADMIN</p>
      <ul>
        {#each adminNav as item (item.path)}
          <li>
            <a href={href(item.path)} aria-current={isActive(item, route.path) ? 'page' : undefined}>
              <Icon name={item.icon} />{item.label}
            </a>
          </li>
        {/each}
      </ul>
    {/if}
  </nav>

  {#if auth.profile}
    <a class="me" href={href('/profil')} aria-current={route.path === '/profil' ? 'page' : undefined}>
      <Avatar id={auth.profile.id} name={auth.profile.display_name} size={40} ring="#ffffff" />
      <span class="me-text">
        <strong>{auth.profile.display_name}</strong>
        <span>{auth.profile.role === 'admin' ? 'Admin' : 'Anggota'}</span>
      </span>
    </a>
  {/if}
</aside>

<nav class="bottom" aria-label="Menu utama">
  {#each memberNav as item (item.path)}
    <a href={href(item.path)} aria-current={isActive(item, route.path) ? 'page' : undefined}>
      <Icon name={item.icon} />
      <span>{item.short}</span>
    </a>
  {/each}
</nav>

<style>
  .sidebar {
    display: none;
  }

  .bottom {
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom));
    height: var(--nav-h);
    padding: 0 6px;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    align-items: center;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 22px;
    box-shadow: var(--shadow);
    z-index: 10;
  }
  .bottom a {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    min-height: 48px;
    border-radius: 14px;
    color: var(--muted);
    font-size: 0.66rem;
    font-weight: 700;
    text-decoration: none;
  }
  .bottom a[aria-current='page'] {
    background: var(--accent);
    color: var(--accent-text);
    font-weight: 800;
  }

  @media (min-width: 900px) {
    .bottom {
      display: none;
    }
    .sidebar {
      position: fixed;
      top: 16px;
      bottom: 16px;
      left: 16px;
      width: calc(var(--sidebar-w) - 16px);
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: 22px 14px;
      background: var(--header-bg);
      color: var(--header-soft);
      border-radius: 28px;
      overflow-y: auto;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 8px;
      color: var(--header-text);
      font-size: 1.1rem;
      font-weight: 800;
      line-height: 1.1;
      text-decoration: none;
    }
    .logo {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--accent);
      color: var(--accent-text);
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 4px;
    }
    .group {
      margin: 18px 12px 6px;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--header-soft);
      opacity: 0.85;
    }
    nav a {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 44px;
      padding: 0 12px;
      border-radius: 14px;
      color: var(--header-soft);
      font-weight: 600;
      text-decoration: none;
    }
    nav a:hover {
      background: rgba(255, 255, 255, 0.08);
    }
    nav a[aria-current='page'] {
      background: var(--accent);
      color: var(--accent-text);
      font-weight: 800;
    }
    .me {
      margin-top: auto;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.1);
      color: var(--header-text);
      text-decoration: none;
    }
    .me[aria-current='page'] {
      box-shadow: inset 0 0 0 2px var(--accent);
    }
    .me-text {
      display: flex;
      flex-direction: column;
      line-height: 1.25;
    }
    .me-text span {
      font-size: 0.8rem;
      color: var(--header-soft);
      font-weight: 600;
    }
  }
</style>
