<script setup lang="ts">
defineProps<{ show?: boolean }>();
</script>

<template>
  <CollapseTransition>
    <div v-if="show" class="mt-4">
      <UrlHttpWarning/>
    </div>
  </CollapseTransition>
</template>
