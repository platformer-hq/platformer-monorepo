<script setup lang="ts">
import VTypo from '~ui-kit-2/typography/components/VTypo.vue';
</script>

<template>
  <VTypo variant="body" :class="cn.root">
    <slot/>
  </VTypo>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    height: 100%;
    padding-right: 16px;
    color: var(--text-color);
  }
}
</style>
