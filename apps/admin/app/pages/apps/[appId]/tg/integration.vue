<script setup lang="ts">
definePageMeta({
  name: PageNames.AppTgIntegration,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppTgIntegrationPage :app-id/>
</template>
