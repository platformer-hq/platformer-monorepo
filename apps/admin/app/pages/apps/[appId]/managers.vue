<script setup lang="ts">
definePageMeta({
  name: PageNames.AppManagers,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppManagersPage :app-id/>
</template>
