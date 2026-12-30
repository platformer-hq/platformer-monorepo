<script setup lang="ts">
defineProps<{ show?: boolean }>();
</script>

<template>
  <ScaleTransition>
    <UrlHttpWarning v-if="show" class="mt-4"/>
  </ScaleTransition>
</template>
