<script setup lang="ts">
import VTypo from '~ui-kit-2/typography/components/VTypo.vue';
</script>

<template>
  <VTypo
    :variant="{ apple: 'callout', common: 'subheadline2' }"
    weight="medium"
    :class="cn.root"
  >
    <slot/>
  </VTypo>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 24px;
    padding: 0 6.5px;
    border-radius: 1000px;
    background-color: var(--destructive-text-color);
    color: var(--text-overlay-color);
  }
}
</style>
