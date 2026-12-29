<script setup lang="ts">
definePageMeta({
  name: PageNames.CreateAppFunction,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppFunctionPage :app-id/>
</template>
