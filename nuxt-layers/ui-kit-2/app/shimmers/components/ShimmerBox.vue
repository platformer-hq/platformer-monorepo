<script setup lang="ts">
// A placeholder of loading content. Sized and shaped by utilities: `size-10 rounded-full`.
import type { KnownHtmlTag } from '~ui-kit-2/types';

export type ShimmerBoxColor = 'tertiary' | 'quaternary';

export interface ShimmerBoxProps {
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
  /**
   * Fill color of the box.
   * @default 'quaternary'
   */
  color?: ShimmerBoxColor;
}

const { as = 'div', color = 'quaternary' } = defineProps<ShimmerBoxProps>();
</script>

<template>
  <component
    :is="as"
    aria-hidden="true"
    :class="[cn.root, color === 'tertiary' && cn.rootTertiary]"
  />
</template>

<style lang="scss" module="cn">
@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }

  50%, 100% {
    transform: translateX(100%);
  }
}

@layer components.shimmer-box {
  .root {
    --shimmer-box-opacity: 30%;

    position: relative;
    display: block;
    overflow: hidden;
    background-color: var(--quaternary-fill-bg-color);

    @include theme.dark {
      --shimmer-box-opacity: 10%;
    }

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      background-image: linear-gradient(
        95deg,
        transparent,
        color-mix(in srgb, var(--text-overlay-color) var(--shimmer-box-opacity), transparent),
        transparent
      );
      animation: shimmer 2s linear infinite;

      @include motion.reduced {
        animation: none;
      }
    }
  }

  .rootTertiary {
    background-color: var(--tertiary-fill-bg-color);
  }
}
</style>
