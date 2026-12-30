<script setup lang="ts">
import { toCssLength } from '~ui-kit/utils/toCssLength';

type Size = 'icon' | 'small' | 'medium' | 'large';

const { size = 'medium' } = defineProps<{
  /**
   * Overrides the width set by `size`. Numbers are pixels.
   */
  width?: number | string;
  /**
   * `icon` fits a colored icon, like the ones in the Telegram settings.
   * @default 'medium'
   */
  size?: Size;
}>();

const cn = useCssModule('cn');

const sizeClasses: Record<Size, string | undefined> = {
  icon: cn.rootIcon,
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
    Icon 50px 44px,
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
