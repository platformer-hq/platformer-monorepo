<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

withDefaults(defineProps<{
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
}>(), {
  as: 'div',
});

defineSlots<{
  left(): unknown;
  right(): unknown;
}>();

</script>

<template>
  <component :is="as" :class="[cn.root, !$slots.right && cn.rootNoRight]">
    <slot name="left" />
    <slot name="right" />
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 16px;
    box-sizing: border-box;
    overflow: hidden;
    padding-right: 20px;
  }

  .rootNoRight {
    grid-template-columns: 1fr;
  }
}
</style>
