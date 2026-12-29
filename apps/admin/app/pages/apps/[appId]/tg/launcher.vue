<script setup lang="ts">
definePageMeta({
  name: PageNames.AppTgLauncher,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppTgLauncherPage :app-id/>
</template>
