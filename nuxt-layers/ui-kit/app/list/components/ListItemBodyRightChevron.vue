<script setup lang="ts">
import { IconDisclosureChevron16 } from '@workspace/icons';

/**
 * Tells that the item opens a page. Only Apple platforms show it, on the others it's hidden.
 */
</script>

<template>
  <IconDisclosureChevron16 :class="cn.root"/>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    // The glyph is 8×14 inside the 16px icon: the margins keep that footprint in the layout.
    margin: -1px -4px;
    color: var(--hint-color);

    @include platform.common {
      display: none;
    }
  }
}
</style>
