<script setup lang="ts">
definePageMeta({
  name: PageNames.AppManager,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppManagerPage :app-id/>
</template>
