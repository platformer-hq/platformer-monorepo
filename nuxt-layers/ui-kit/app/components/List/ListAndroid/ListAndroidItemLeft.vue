<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

withDefaults(defineProps<{
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
  width?: number | string;
  /**
   * @default 'default'
   */
  size?: 'default' | 'small' | 'large';
}>(), {
  as: 'div',
  size: 'default',
});
const cn = useCssModule('cn');

const sizeClasses: Record<'default' | 'small' | 'large', string | undefined> = {
  default: cn.rootDefault,
  large: cn.rootLarge,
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
    width: 44px;
  }

  .rootLarge {
    width: 51px;
  }
}
</style>
