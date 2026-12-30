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
    color: var(--subtitle-text-color);
  }
}
</style>
