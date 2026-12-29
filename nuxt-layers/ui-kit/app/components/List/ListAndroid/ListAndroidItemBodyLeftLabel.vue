<script setup lang="ts">
import type { TypographyAndroidProps } from '~ui-kit/components/Typography/TypographyAndroid/TypographyAndroid.vue';

defineProps<{
  /**
   * True if the medium font-weight should be applied.
   */
  medium?: boolean;
  maxLines?: TypographyAndroidProps['maxLines'];
}>();
</script>

<template>
  <TypographyAndroid
    variant="body"
    :max-lines
    :class="cn.root"
    :weight="medium ? 'medium' : undefined"
  >
    <slot />
  </TypographyAndroid>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    width: 100%;
  }
}
</style>
