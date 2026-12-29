<script setup lang="ts">
definePageMeta({
  name: PageNames.AppTransferCreate,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppTransferCreatePage :app-id/>
</template>
