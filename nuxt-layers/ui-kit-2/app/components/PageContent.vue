<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit-2/types';

export interface PageContentProps {
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
}

/**
 * Page content column: takes the full width, limited and centered on wide screens.
 */
withDefaults(defineProps<PageContentProps>(), {
  as: 'div',
});

const element = useTemplateRef<HTMLElement>('element');

defineExpose({ element });
</script>

<template>
  <component :is="as" ref="element" :class="cn.root">
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components.page-content {
  .root {
    width: 100%;
    max-width: 450px;
    margin-inline: auto;
  }
}
</style>
