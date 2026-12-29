<script setup lang="ts">
import type { PagePaddingsProps } from './PagePaddings.vue';

withDefaults(defineProps<Pick<PagePaddingsProps, 'as' | 'top' | 'bottom'>>(), {
  bottom: undefined,
  top: undefined,
});
</script>

<template>
  <PagePaddings v-bind="$props" :left="false" :right="false">
    <slot/>
  </PagePaddings>
</template>
