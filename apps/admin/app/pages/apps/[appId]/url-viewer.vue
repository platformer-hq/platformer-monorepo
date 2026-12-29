<script setup lang="ts">
definePageMeta({
  name: PageNames.AppUrlViewer,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppUrlViewerPage :app-id/>
</template>
