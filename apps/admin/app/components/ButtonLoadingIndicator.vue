<script setup lang="ts">
/**
 * Loading indicator of a button. Pass it to the `icon` slot of VButton.
 */
defineProps<{ show?: boolean }>();
</script>

<template>
  <ButtonIconTransition collapse>
    <LoadingIndicator v-if="show" :size="20"/>
  </ButtonIconTransition>
</template>
