<script setup lang="ts">
defineProps<{
  /**
   * Element size in pixels.
   */
  size: number;
  color?: string;
}>();
</script>

<template>
  <span :class="cn.root">
    <svg :class="cn.icon" :width="size" :height="size">
      <circle
        cx="50%"
        cy="50%"
        r="50%"
        stroke-linecap="round"
        stroke="currentcolor"
      />
    </svg>
  </span>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .icon {
    fill: transparent;
    overflow: visible;
    display: block;
    animation: 1.4s ease-in-out infinite stroke, 1.4s linear infinite spin;
    stroke-width: 9%;
  }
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
  0% {
    stroke-dasharray: 1, 500%;
    stroke-dashoffset: 0;
  }

  50% {
    stroke-dasharray: 250%, 500%;
    stroke-dashoffset: -37.5%;
  }

  100% {
    stroke-dasharray: 250%, 500%;
    stroke-dashoffset: -312.5%;
  }
}
</style>
