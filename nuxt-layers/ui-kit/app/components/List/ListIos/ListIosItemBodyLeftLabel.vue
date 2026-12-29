<script setup lang="ts">
import type {
  TypographyIosProps,
} from '~ui-kit/components/Typography/TypographyIos/TypographyIos.vue';

defineProps<{
  /**
   * True if the medium font-weight should be applied.
   */
  medium?: boolean;
  maxLines?: TypographyIosProps['maxLines'];
}>();
</script>

<template>
  <TypographyIos
    variant="body"
    :class="cn.root"
    :max-lines
    :weight="medium ? 'medium' : undefined"
  >
    <slot />
  </TypographyIos>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    width: 100%;
  }
}
</style>
