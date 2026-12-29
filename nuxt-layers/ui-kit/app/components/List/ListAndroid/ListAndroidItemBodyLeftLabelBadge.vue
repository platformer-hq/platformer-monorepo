<script setup lang="ts">
import type { BadgeAndroidProps } from '~ui-kit/components/Badge/BadgeAndroid.vue';

defineProps<BadgeAndroidProps>();
</script>

<template>
  <BadgeAndroid :class="cn.root" v-bind="$props">
    <slot/>
  </BadgeAndroid>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    margin-left: 6px;
  }
}
</style>
