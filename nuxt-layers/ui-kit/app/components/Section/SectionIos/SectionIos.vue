<script setup lang="ts">
defineSlots<{
  header(): unknown;
  default(): unknown;
  footer(): unknown;
}>();
</script>

<template>
  <section>
    <slot name="header"/>
    <RoundedPanelIos class="overflow-hidden bg-(--tgui-section-ios-list-bg)">
      <slot/>
    </RoundedPanelIos>
    <slot name="footer"/>
  </section>
</template>
