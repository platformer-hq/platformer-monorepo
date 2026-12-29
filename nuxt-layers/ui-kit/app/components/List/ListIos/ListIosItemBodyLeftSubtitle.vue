<script setup lang="ts">
import type {
  TypographyIosProps,
} from '~ui-kit/components/Typography/TypographyIos/TypographyIos.vue';

defineProps<{
  maxLines?: TypographyIosProps['maxLines'];
}>();
</script>

<template>
  <TypographyIos variant="subheadline2" :max-lines :class="cn.root">
    <slot />
  </TypographyIos>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    width: 100%;
    color: var(--tgui-list-ios-item-body-left-subtitle-color);
  }
}
</style>
