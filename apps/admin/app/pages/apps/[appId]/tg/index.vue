<script setup lang="ts">
definePageMeta({
  name: PageNames.AppTg,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppTgPage :app-id/>
</template>
