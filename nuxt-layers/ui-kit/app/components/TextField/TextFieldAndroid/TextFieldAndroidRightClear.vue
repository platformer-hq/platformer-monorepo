<script lang="ts" setup>
import { IconXmark24 } from '@workspace/icons';

</script>

<template>
  <div :class="cn.root">
    <IconXmark24 class="block" :size="24"/>
  </div>
</template>

<style lang="scss" module="cn">
@use "~scss/mixins";

@layer components {
  .root {
    box-sizing: content-box;
    padding: 8px;
    margin-right: -6px;
    color: var(--tgui-text-field-android-right-clear-color);

    @include mixins.clickable;
  }
}
</style>
