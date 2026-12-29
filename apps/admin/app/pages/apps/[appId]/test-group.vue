<script setup lang="ts">
definePageMeta({
  name: PageNames.AppTestGroup,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppTestGroupPage :app-id/>
</template>
