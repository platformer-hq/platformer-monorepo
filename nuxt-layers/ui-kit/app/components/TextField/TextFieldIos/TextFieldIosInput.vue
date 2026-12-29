<script lang="ts" setup>
defineSlots<{
  default(): unknown;
  placeholder(): unknown;
}>();
</script>

<template>
  <div :class="cn.root">
    <slot/>
    <slot name="placeholder"/>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    height: 100%;
    position: relative;

    // The placeholder is a separate component, so it reads this variable to hide itself.
    &:has(input:not(:placeholder-shown)) {
      --text-field-placeholder-display: none;
    }
  }
}
</style>
