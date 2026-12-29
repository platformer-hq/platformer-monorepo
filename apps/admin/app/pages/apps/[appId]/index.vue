<script setup lang="ts">
definePageMeta({
  name: PageNames.App,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppPage :app-id/>
</template>
