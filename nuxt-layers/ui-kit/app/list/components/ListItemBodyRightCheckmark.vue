<script setup lang="ts">
import { IconCheckmarkAndroid28, IconCheckmarkIOS28 } from '@workspace/icons';
</script>

<template>
  <i :class="cn.root">
    <!-- Both icons are rendered: markup is prerendered without knowing the platform. -->
    <IconCheckmarkIOS28 :class="cn.iconApple"/>
    <IconCheckmarkAndroid28 :class="cn.iconCommon"/>
  </i>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    margin: 0 -6px;
    color: var(--accent-text-color);
  }

  .iconApple {
    @include platform.common {
      display: none;
    }
  }

  .iconCommon {
    @include platform.apple {
      display: none;
    }
  }
}
</style>
