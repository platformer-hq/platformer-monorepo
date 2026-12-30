<script setup lang="ts">
import VTypo, { type TypoProps } from '~ui-kit-2/typography/components/VTypo.vue';

defineProps<{
  maxLines?: TypoProps['maxLines'];
}>();
</script>

<template>
  <VTypo
    :variant="{ apple: 'subheadline2', common: 'subheadline1' }"
    :max-lines
    :class="cn.root"
  >
    <slot/>
  </VTypo>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    width: 100%;
    color: var(--subtitle-text-color);
  }
}
</style>
