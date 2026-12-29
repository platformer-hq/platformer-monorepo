<script setup lang="ts">
</script>

<template>
  <TypographyAndroid :class="cn.root" variant="body">
    <slot/>
  </TypographyAndroid>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    color: var(--tgui-list-android-item-body-right-label-color);
  }
}
</style>
