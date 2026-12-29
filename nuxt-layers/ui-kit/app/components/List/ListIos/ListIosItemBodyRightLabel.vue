<script setup lang="ts">
</script>

<template>
  <TypographyIos :class="cn.root" variant="body">
    <slot/>
  </TypographyIos>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    color: var(--tgui-list-ios-item-body-right-label-color);
  }
}
</style>
