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
    <slot name="header"/>
    <RoundedPanelIos class="overflow-hidden" :style="{ backgroundColor: listBgColor }">
      <slot/>
    </RoundedPanelIos>
    <slot name="footer"/>
  </section>
</template>
