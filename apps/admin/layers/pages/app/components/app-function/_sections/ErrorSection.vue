<script setup lang="ts">
defineProps<{ error?: string }>();
</script>

<template>
  <CollapseTransition>
    <div v-if="error" class="pt-3">
      <RoundedPanel
        class="bg-(--destructive-opaque-bg-color) text-(--destructive-text-color) p-4"
      >
        <VTypo variant="body">
          {{ error }}
        </VTypo>
      </RoundedPanel>
    </div>
  </CollapseTransition>
</template>
