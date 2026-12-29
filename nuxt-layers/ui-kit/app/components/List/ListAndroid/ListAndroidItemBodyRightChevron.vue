<script setup lang="ts">
import { IconChevronRight28 } from '@workspace/icons';
</script>

<template>
  <IconChevronRight28 :class="cn.root"/>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    width: 20px;
    margin-right: -6.5px;
    color: var(--tgui-list-android-item-body-right-chevron-color);
  }
}
</style>
