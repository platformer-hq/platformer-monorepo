<script setup lang="ts">
definePageMeta({
  name: PageNames.AppTestGroups,
  validate: validateParamsAppId,
});

const appId = useParamsAppId();
</script>

<template>
  <AppTestGroupsPage :app-id/>
</template>
