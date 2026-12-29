<script setup lang="ts">
import type { BadgeIosProps } from '~ui-kit/components/Badge/BadgeIos.vue';

defineProps<BadgeIosProps>();
</script>

<template>
  <BadgeIos :class="cn.root" v-bind="$props">
    <slot/>
  </BadgeIos>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    margin-left: 6px;
  }
}
</style>
