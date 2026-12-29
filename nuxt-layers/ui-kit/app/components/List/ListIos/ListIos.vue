<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

withDefaults(defineProps<{
  /**
   * @default 'ul'
   */
  as?: KnownHtmlTag;
}>(), {
  as: 'ul',
});
</script>

<template>
  <component :is="as" :class="cn.root">
    <slot />
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    appearance: none;
    display: block;
    margin: 0;
    padding: 0;
    overflow: hidden;
  }
}
</style>
