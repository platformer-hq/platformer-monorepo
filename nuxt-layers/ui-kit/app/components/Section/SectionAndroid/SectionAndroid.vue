<script setup lang="ts">
defineProps<{
  /**
   * Background color of the panel with the section content.
   */
  listBgColor?: string;
}>();
defineSlots<{
  header(): unknown;
  default(): unknown;
  footer(): unknown;
}>();
</script>

<template>
  <section>
    <RoundedPanelAndroid class="overflow-hidden" :style="{ backgroundColor: listBgColor }">
      <slot name="header"/>
      <slot/>
    </RoundedPanelAndroid>
    <slot name="footer"/>
  </section>
</template>
