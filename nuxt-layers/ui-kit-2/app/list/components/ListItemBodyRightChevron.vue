<script setup lang="ts">
import { IconDisclosureChevron16 } from '@workspace/icons';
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
  }
}
</style>
