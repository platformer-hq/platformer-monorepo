<script setup lang="ts">
definePageMeta({
  name: PageNames.AppManagerInvite,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppManagerInvitePage :app-id/>
</template>
