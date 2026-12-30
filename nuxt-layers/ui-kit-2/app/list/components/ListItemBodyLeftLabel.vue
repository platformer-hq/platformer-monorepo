<script setup lang="ts">
import VTypo, { type TypoProps } from '~ui-kit-2/typography/components/VTypo.vue';

defineProps<{
  /**
   * True if the medium font weight should be applied.
   */
  medium?: boolean;
  maxLines?: TypoProps['maxLines'];
}>();
</script>

<template>
  <VTypo
    variant="body"
    :max-lines
    :weight="medium ? 'medium' : undefined"
    :class="cn.root"
  >
    <slot/>
  </VTypo>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    width: 100%;
  }
}
</style>
