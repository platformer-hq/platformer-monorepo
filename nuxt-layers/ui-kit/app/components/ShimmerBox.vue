<script lang="ts" setup>
import type { KnownHtmlTag } from '~ui-kit/types';

export interface ShimmerBoxProps {
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
  bgColor?: string;
  shimmerColor?: string;
  rounded?: boolean;
  height?: string | number;
  width?: string | number;
  borderRadius?: string | number;
  margin?: string | number;
  display?: string;
}

const { as = 'div', bgColor } = defineProps<ShimmerBoxProps>();
</script>

<template>
  <component
    :is="as"
    :class="[cn.root, rounded && cn.rootRounded]"
    :style="{
      background: bgColor,
      height: toPx(height),
      width: toPx(width),
      borderRadius: toPx(borderRadius),
      margin: toPx(margin),
      display,
      '--tgui-shimmer-box-shine-color': shimmerColor,
    }"
  >
    <span :class="cn.shine"/>
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components.shimmer-box {
  .root {
    position: relative;
    overflow: hidden;
  }

  .rootRounded {
    border-radius: 10000px;
  }

  .shine {
    inset: 0;
    position: absolute;
    min-width: 150px;
    z-index: 0;
    background-image: linear-gradient(95deg, transparent, var(--tgui-shimmer-box-shine-color), transparent);
    animation: shine 2s linear infinite;

    @include motion.reduced {
      display: none;
    }
  }
}

@keyframes shine {
  0% {
    transform: translateX(-100%);
  }

  50%,
  100% {
    transform: translateX(100%);
  }
}
</style>
