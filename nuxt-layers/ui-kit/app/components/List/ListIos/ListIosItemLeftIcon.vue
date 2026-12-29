<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

withDefaults(defineProps<{
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
  /**
   * True if the left small padding should be added.
   */
  padLeft?: boolean;
}>(), {
  as: 'div',
});

</script>

<template>
  <component :is="as" :class="[cn.root, padLeft && cn.rootPadLeft]">
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
  }

  .rootPadLeft {
    padding-left: 6px;
  }
}
</style>
