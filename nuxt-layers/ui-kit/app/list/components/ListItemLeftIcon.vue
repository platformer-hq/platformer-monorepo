<script setup lang="ts">
defineProps<{
  /**
   * True to add a small left padding on Apple platforms.
   */
  padLeft?: boolean;
}>();
</script>

<template>
  <div :class="[cn.root, padLeft && cn.rootPadLeft]">
    <slot/>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    width: 100%;
    height: 100%;
  }

  .rootPadLeft {
    @include platform.apple {
      padding-left: 6px;
    }
  }
}
</style>
