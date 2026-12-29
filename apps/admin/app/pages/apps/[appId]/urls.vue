<script setup lang="ts">
definePageMeta({
  name: PageNames.AppUrls,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppUrlsPage :app-id/>
</template>
