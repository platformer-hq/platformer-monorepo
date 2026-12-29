<script setup lang="ts">
</script>

<template>
  <TypographyAndroid
    :class="cn.root"
    variant="subheadline2"
    weight="medium"
  >
    <slot/>
  </TypographyAndroid>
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
    background: var(--tgui-list-android-item-body-right-badge-bg);
    color: var(--tgui-list-android-item-body-right-badge-color);
    height: 24px;
  }
}
</style>
