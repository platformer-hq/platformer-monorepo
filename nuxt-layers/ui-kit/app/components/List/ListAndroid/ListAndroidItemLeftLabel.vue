<script setup lang="ts">
</script>

<template>
  <TypographyAndroid variant="body" :class="cn.root">
    <slot />
  </TypographyAndroid>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    padding-right: 16px;
    height: 100%;
    display: flex;
    align-items: center;
    color: var(--tgui-list-android-item-left-label-color);
  }
}
</style>
