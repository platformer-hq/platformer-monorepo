<script setup lang="ts">
definePageMeta({
  name: PageNames.AppCache,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppCachePage :app-id/>
</template>
