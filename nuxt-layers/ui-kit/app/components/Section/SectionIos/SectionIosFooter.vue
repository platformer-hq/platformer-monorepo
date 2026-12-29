<script setup lang="ts">
</script>

<template>
  <TypographyIos :class="cn.root" variant="footnote">
    <slot/>
  </TypographyIos>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    padding: 8px 16px;
    color: var(--tgui-section-ios-footer-color);
  }
}
</style>
