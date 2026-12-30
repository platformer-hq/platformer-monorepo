<script setup lang="ts">
import type { AnyColor } from '~ui-kit-2/types';
import { anyColorToCssColor } from '~ui-kit-2/utils/anyColorToCssColor';
import { toCssLength } from '~ui-kit-2/utils/toCssLength';

export interface LoadingIndicatorProps {
  /**
   * Any CSS length. Numbers are treated as pixels.
   */
  size: number | string;
  /**
   * @default 'currentcolor'
   */
  color?: AnyColor;
}

const props = defineProps<LoadingIndicatorProps>();

const style = computed(() => ({
  '--loading-indicator-size': toCssLength(props.size),
  color: props.color && anyColorToCssColor(props.color),
}));
</script>

<template>
  <div :class="cn.root" :style role="progressbar">
    <!--
      Both variants are rendered: pages are prerendered, so the platform is only known to CSS.
    -->
    <div :class="cn.apple">
      <span
        v-for="i in 8"
        :key="i"
        :class="cn.particle"
        :style="{
          animationDelay: `${125 * i}ms`,
          transform: `rotate(${45 * i}deg) translate3d(0, -125%, 0)`,
        }"
      />
    </div>
    <svg :class="cn.common" width="100%" height="100%">
      <circle
        cx="50%"
        cy="50%"
        r="50%"
        stroke-linecap="round"
        stroke="currentColor"
      />
    </svg>
  </div>
</template>

<style lang="scss" module="cn">
@use "sass:list";
@use "sass:map";

@layer components {
  .root {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--loading-indicator-size);
    height: var(--loading-indicator-size);
  }

  .apple {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;

    @include platform.common {
      display: none;
    }
  }

  .particle {
    position: absolute;
    width: 11%;
    height: 30%;
    background-color: currentcolor;
    border-radius: 1000px;
    transform-origin: center;
    opacity: 0.5;
    animation: particle 1s steps(8) infinite;
  }

  .common {
    display: block;
    overflow: visible;
    fill: transparent;
    stroke-width: 9%;
    animation:
      1.4s ease-in-out infinite stroke,
      1.4s linear infinite spin;

    @include platform.apple {
      display: none;
    }
  }
}

@mixin particleFrame($step, $opacity) {
  #{$step * 12.5}% {
    opacity: $opacity;
  }
}

@keyframes particle {
  @include particleFrame(0, 1);
  @include particleFrame(1, 0.82);
  @include particleFrame(2, 0.65);
  @include particleFrame(3, 0.6);
  @include particleFrame(4, 0.5);
  @include particleFrame(8, 0.5);
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

@keyframes stroke {
  // Keyframe: (dasharray, dashoffset).
  $settings: (
    "0%": (#{1, 500%}, 0),
    "50%": (#{250%, 500%}, -37.5%),
    "100%": (#{250%, 500%}, -312.5%),
  );

  @each $percentage, $stroke in $settings {
    #{$percentage} {
      stroke-dasharray: list.nth($stroke, 1);
      stroke-dashoffset: list.nth($stroke, 2);
    }
  }
}
</style>
