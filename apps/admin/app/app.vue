<script setup lang="ts">
import { ApiGraphQLResponseError } from '@workspace/api';

const apiStore = useApiStore();

if (import.meta.client) {
  const { data: response } = useQuery({
    ...useAuthenticateQueryOptions(),
    retry(_, error) {
      return !ApiGraphQLResponseError.is(error) || !error.hasErrorWithCode('ERR_INIT_DATA_INVALID');
    },
    staleTime: 0,
  });

  watch(response, data => {
    if (data) {
      apiStore.setToken({ expiresAt: data.expiresAt, token: data.token });
    }
  }, { immediate: true });

  if (!isPageReload()) {
    await navigateToHomePage({ replace: true });
  }
}
</script>

<template>
  <Head>
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1, user-scalable=no"
    >
  </Head>
  <ClientOnly>
    <NavigationStateProvider>
      <AppInitializer v-slot="{transition}">
        <NuxtPage v-if="apiStore.token" :page-key="route => route.path" :transition="transition"/>
        <ToastHost v-slot="{text}">
          <AutoTypography variant="subheadline2" weight="medium">
            {{ text }}
          </AutoTypography>
        </ToastHost>
      </AppInitializer>
    </NavigationStateProvider>
  </ClientOnly>
</template>
