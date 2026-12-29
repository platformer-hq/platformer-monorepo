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
  <div :class="cn.root" :style="{ width: toPx(size), height: toPx(size), color }">
    <span
      v-for="i in 8"
      :key="i"
      :class="cn.particle"
      :style="{
        'animation-delay': `${125 * i}ms`,
        transform: `rotate(${45 * i}deg) translate3d(0, -125%, 0)`,
      }"
    />
    </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    justify-content: center;
    align-items: center;
    color: currentcolor;
    position: relative;
    aspect-ratio: 1/1;
  }

  .particle {
    position: absolute;
    background-color: currentcolor;
    border-radius: 1000px;
    transform-origin: center;
    animation: ping 1s steps(8) infinite;
    opacity: 0.5;
    width: 11%;
    height: 30%;
  }
}

@keyframes ping {
  0% {
    opacity: 1;
  }

  12.5% {
    opacity: 0.82;
  }

  25% {
    opacity: 0.65;
  }

  37.5% {
    opacity: 0.6;
  }

  50% {
    opacity: 0.5;
  }

  100% {
    opacity: 0.5;
  }
}
</style>
