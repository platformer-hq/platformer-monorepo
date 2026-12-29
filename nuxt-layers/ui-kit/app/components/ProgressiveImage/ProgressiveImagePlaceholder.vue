<script lang="ts" setup>
defineProps<{
  color?: string;
  borderRadius?: string | number;
}>();
</script>

<template>
  <div
    :class="cn.root"
    :style="{borderRadius: toPx(borderRadius), backgroundColor: color}"
  />
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
}
</style>
