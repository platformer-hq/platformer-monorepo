<script lang="ts" setup>
import { IconMagnify24 } from '@workspace/icons';

</script>

<template>
  <IconMagnify24 :class="cn.root" :size="22"/>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    color: var(--tgui-text-field-android-left-magnify-icon-color);
  }
}
</style>
