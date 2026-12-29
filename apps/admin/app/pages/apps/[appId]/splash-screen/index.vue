<script setup lang="ts">
definePageMeta({
  name: PageNames.AppSplashScreen,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppSplashScreenPage :app-id/>
</template>
