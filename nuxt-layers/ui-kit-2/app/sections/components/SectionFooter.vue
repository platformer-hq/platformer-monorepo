<script setup lang="ts">
import VTypo from '~ui-kit-2/typography/components/VTypo.vue';
</script>

<template>
  <VTypo :class="cn.root" :variant="{ apple: 'footnote', common: 'subheadline2' }">
    <slot/>
  </VTypo>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    color: var(--subtitle-text-color);

    @include platform.apple {
      padding: 8px 16px;
    }

    @include platform.common {
      padding: 12px 20px;
    }
  }
}
</style>
