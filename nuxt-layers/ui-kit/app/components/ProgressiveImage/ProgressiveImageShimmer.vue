<script lang="ts" setup>
import type { ShimmerBoxProps } from '~ui-kit/components/ShimmerBox.vue';

export type ProgressiveImageShimmerProps = ShimmerBoxProps;

defineProps<ProgressiveImageShimmerProps>();
</script>

<template>
  <ShimmerBox v-bind="$props" :class="cn.root"/>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
}
</style>
