<script setup lang="ts">
</script>

<template>
  <TypographyIos variant="body" :class="cn.root">
    <slot />
  </TypographyIos>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    padding-right: 16px;
    height: 100%;
    display: flex;
    align-items: center;
    color: var(--tgui-list-ios-item-left-label-color);
  }
}
</style>
