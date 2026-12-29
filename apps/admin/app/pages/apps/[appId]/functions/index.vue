<script setup lang="ts">
definePageMeta({
  name: PageNames.AppFunctions,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppFunctionsPage :app-id/>
</template>
