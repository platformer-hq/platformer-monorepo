<script setup lang="ts">
import { toCssLength } from '~ui-kit-2/utils/toCssLength';

type Size = 'small' | 'medium' | 'large';

const { size = 'medium' } = defineProps<{
  /**
   * Overrides the width set by `size`. Numbers are pixels.
   */
  width?: number | string;
  /**
   * @default 'medium'
   */
  size?: Size;
}>();

const cn = useCssModule('cn');

const sizeClasses: Record<Size, string | undefined> = {
  large: cn.rootLarge,
  medium: cn.rootMedium,
  small: cn.rootSmall,
};
</script>

<template>
  <div :class="sizeClasses[size]" :style="{ width: toCssLength(width) }">
    <slot/>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  @each $size, $apple, $common in (
    Small 32px 40px,
    Medium 40px 44px,
    Large 50px 51px,
  ) {
    .root#{$size} {
      @include platform.apple {
        width: $apple;
      }

      @include platform.common {
        width: $common;
      }
    }
  }
}
</style>
