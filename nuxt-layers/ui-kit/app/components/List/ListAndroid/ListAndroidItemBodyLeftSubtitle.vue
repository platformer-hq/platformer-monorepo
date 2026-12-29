<script setup lang="ts">
import type {
  TypographyAndroidProps,
} from '~ui-kit/components/Typography/TypographyAndroid/TypographyAndroid.vue';

defineProps<{
  maxLines?: TypographyAndroidProps['maxLines'];
}>();
</script>

<template>
  <TypographyAndroid variant="subheadline1" :max-lines :class="cn.root">
    <slot />
  </TypographyAndroid>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    width: 100%;
    color: var(--tgui-list-android-item-body-left-subtitle-color);
  }
}
</style>
