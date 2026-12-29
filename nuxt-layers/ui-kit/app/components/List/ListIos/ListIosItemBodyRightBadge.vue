<script setup lang="ts">
</script>

<template>
  <TypographyIos :class="cn.root" variant="callout">
    <slot/>
  </TypographyIos>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 6.5px;
    border-radius: 1000px;
    min-width: 24px;
    background: var(--tgui-list-ios-item-body-right-badge-bg);
    color: var(--tgui-list-ios-item-body-right-badge-color);
    height: 24px;
  }
}
</style>
