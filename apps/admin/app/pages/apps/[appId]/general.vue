<script setup lang="ts">
definePageMeta({
  name: PageNames.AppGeneral,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppGeneralPage :app-id/>
</template>
