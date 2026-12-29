<script setup lang="ts">
defineSlots<{
  header(): unknown;
  default(): unknown;
  footer(): unknown;
}>();
</script>

<template>
  <section>
    <RoundedPanelAndroid class="overflow-hidden bg-(--tgui-section-android-list-bg)">
      <slot name="header"/>
      <slot/>
    </RoundedPanelAndroid>
    <slot name="footer"/>
  </section>
</template>
