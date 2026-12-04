<script lang="ts">
  import { avatarColor, initials } from '../ui/avatar';

  let { id, name, size = 28, ring = '' }: { id: string; name: string; size?: number; ring?: string } = $props();
</script>

<span
  class="avatar"
  aria-hidden="true"
  style="width:{size}px;height:{size}px;font-size:{Math.round(size * 0.38)}px;background:{avatarColor(id)};{ring ? `box-shadow:0 0 0 2px ${ring};` : ''}"
>{initials(name)}</span>

<style>
  .avatar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border-radius: 50%;
    color: #ffffff;
    font-weight: 800;
    line-height: 1;
  }
</style>
