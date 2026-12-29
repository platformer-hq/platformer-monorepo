<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

// TODO: Rename sizes.

withDefaults(defineProps<{
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
  width?: number | string;
  /**
   * @default 'default'
   */
  size?: 'default' | 'small';
}>(), {
  as: 'div',
  size: 'default',
});
const cn = useCssModule('cn');

const sizeClasses: Record<'default' | 'small', string | undefined> = {
  default: cn.rootDefault,
  small: cn.rootSmall,
};
</script>

<template>
  <component :is="as" :class="sizeClasses[size]" :style="{width: toPx(width)}">
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .rootSmall {
    width: 32px;
  }

  .rootDefault {
    width: 50px;
  }
}
</style>
