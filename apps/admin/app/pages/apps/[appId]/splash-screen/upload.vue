<script setup lang="ts">
definePageMeta({
  name: PageNames.AppSplashScreenUpload,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppSplashScreenUploadPage :app-id/>
</template>
