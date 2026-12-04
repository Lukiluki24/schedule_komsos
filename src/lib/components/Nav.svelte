<script lang="ts">
  import { route, href } from '../router.svelte';
  import { adminNav, isActive, memberNav } from '../nav';
  import { isAdmin } from '../stores/session.svelte';
</script>

<!-- Desktop: sidebar. HP: bottom nav (hanya menu anggota; menu admin lewat Profil). -->
<nav class="sidebar" aria-label="Menu utama">
  <div class="brand">Jadwal Komsos</div>
  <ul>
    {#each memberNav as item (item.path)}
      <li>
        <a href={href(item.path)} aria-current={isActive(item, route.path) ? 'page' : undefined}>
          <span aria-hidden="true">{item.icon}</span>{item.label}
        </a>
      </li>
    {/each}
  </ul>
  {#if isAdmin()}
    <div class="group">Admin</div>
    <ul>
      {#each adminNav as item (item.path)}
        <li>
          <a href={href(item.path)} aria-current={isActive(item, route.path) ? 'page' : undefined}>
            <span aria-hidden="true">{item.icon}</span>{item.label}
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</nav>

<nav class="bottom" aria-label="Menu utama">
  {#each memberNav as item (item.path)}
    <a href={href(item.path)} aria-current={isActive(item, route.path) ? 'page' : undefined}>
      <span class="icon" aria-hidden="true">{item.icon}</span>
      <span class="label">{item.label}</span>
    </a>
  {/each}
</nav>

<style>
  a {
    text-decoration: none;
    color: var(--muted);
  }
  a[aria-current='page'] {
    color: var(--primary);
    font-weight: 600;
  }

  .sidebar {
    display: none;
  }
  .bottom {
    position: fixed;
    inset: auto 0 0 0;
    height: var(--nav-h);
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    background: var(--surface);
    border-top: 1px solid var(--border);
    padding-bottom: env(safe-area-inset-bottom);
    z-index: 10;
  }
  .bottom a {
    display: grid;
    place-items: center;
    align-content: center;
    gap: 2px;
    min-height: 44px;
    font-size: 0.7rem;
  }
  .bottom .icon {
    font-size: 1.15rem;
    line-height: 1;
  }

  @media (min-width: 900px) {
    .bottom {
      display: none;
    }
    .sidebar {
      display: block;
      position: fixed;
      inset: 0 auto 0 0;
      width: var(--sidebar-w);
      padding: 1rem 0.75rem;
      background: var(--surface);
      border-right: 1px solid var(--border);
      overflow-y: auto;
    }
    .brand {
      font-weight: 700;
      font-size: 1.1rem;
      padding: 0 0.5rem 1rem;
    }
    .group {
      margin: 1rem 0.5rem 0.25rem;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--muted);
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .sidebar a {
      display: flex;
      gap: 0.6rem;
      align-items: center;
      min-height: 44px;
      padding: 0 0.75rem;
      border-radius: var(--radius);
    }
    .sidebar a[aria-current='page'] {
      background: var(--bg);
    }
  }
</style>
