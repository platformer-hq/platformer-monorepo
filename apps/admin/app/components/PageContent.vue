<script lang="ts" setup>
/**
 * This component is responsible for providing a container with a restricted width, equal to
 * the max possible view content width.
 */
import type { KnownHtmlTag } from '~ui-kit/types';

const { as = 'div' } = defineProps<{
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
}>();
</script>

<template>
  <component :is="as" class="max-w-112.5 m-auto">
    <slot />
  </component>
</template>
