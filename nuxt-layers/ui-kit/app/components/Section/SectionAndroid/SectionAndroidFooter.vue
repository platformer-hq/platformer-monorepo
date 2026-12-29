<script setup lang="ts">
</script>

<template>
  <TypographyAndroid :class="cn.root" variant="subheadline2">
    <slot/>
  </TypographyAndroid>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    padding: 12px 20px;
    color: var(--tgui-section-android-footer-color);
  }
}
</style>
