<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

const { as = 'div' } = defineProps<{
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
}>();
</script>

<template>
  <component :is="as" :class="cn.root">
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components.rounded-panel {
  .root {
    border-radius: var(--tgui-rounded-panel-android-border-radius, 16px);
  }
}
</style>
