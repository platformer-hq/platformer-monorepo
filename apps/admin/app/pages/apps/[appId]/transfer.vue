<script setup lang="ts">
definePageMeta({
  name: PageNames.AppTransfer,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppTransferPage :app-id/>
</template>
