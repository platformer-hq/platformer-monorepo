<script lang="ts" setup>
import { IconXMarkCircleFill20 } from '@workspace/icons';

</script>

<template>
  <div :class="cn.root">
    <IconXMarkCircleFill20 class="block" :size="20"/>
  </div>
</template>

<style lang="scss" module="cn">
@use "~scss/mixins";

@layer components {
  .root {
    box-sizing: content-box;
    padding: 5px;
    margin-right: -7px;
    color: var(--tgui-text-field-ios-right-clear-color);

    @include mixins.clickable;
  }
}
</style>
